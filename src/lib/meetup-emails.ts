import 'server-only'

import MeetupCanceled from '@/emails/meetup-canceled'
import MeetupRequestAccepted from '@/emails/meetup-request-accepted'
import MeetupRequestDeclined from '@/emails/meetup-request-declined'
import MeetupRequested from '@/emails/meetup-requested'
import MeetupScheduled from '@/emails/meetup-scheduled'
import MeetupTimeProposed from '@/emails/meetup-time-proposed'
import { getLanguageName } from '@/lib/constants/languages'
import { getDisplayName } from '@/lib/display-name'
import { appUrl, sendEmailSafely } from '@/lib/email'
import { formatDateRange, formatMeetupTime } from '@/lib/format'
import { meetupPath, type MeetupRole } from '@/lib/meetups'
import { prisma } from '@/lib/prisma'

// The emails of the meetup process, one function per email. Meetup Server Actions call them
// after saving the change. Every email goes to the *other* person (except "scheduled", which goes
// to both), uses display names and never shows anyone's email address.
// Failed emails are only logged (sendEmailSafely): the change is already saved.

const personSelect = {
  id: true,
  name: true,
  email: true,
  profile: { select: { displayName: true } }
} as const

async function getMeetupForEmail(meetupId: string) {
  return prisma.meetup.findUniqueOrThrow({
    where: { id: meetupId },
    select: {
      id: true,
      practiceLanguageCode: true,
      availableFrom: true,
      availableUntil: true,
      scheduledFor: true,
      meetingPoint: true,
      proposedFor: true,
      proposedMeetingPoint: true,
      proposedLanguageCode: true,
      location: { select: { name: true, timeZone: true } },
      traveler: { select: personSelect },
      localGuide: { select: personSelect },
      // The traveler's request message.
      messages: { orderBy: { createdAt: 'asc' }, take: 1, select: { body: true } }
    }
  })
}

type MeetupForEmail = Awaited<ReturnType<typeof getMeetupForEmail>>

// The person on `role`'s side and the other one.
function people(meetup: MeetupForEmail, role: MeetupRole) {
  return role === 'traveler'
    ? { me: meetup.traveler, other: meetup.localGuide, otherRole: 'localGuide' as const }
    : { me: meetup.localGuide, other: meetup.traveler, otherRole: 'traveler' as const }
}

/** 1. To the local guide: a traveler sent them a request. */
export async function sendMeetupRequestedEmail(meetupId: string) {
  const meetup = await getMeetupForEmail(meetupId)
  const travelerName = getDisplayName(meetup.traveler)

  await sendEmailSafely({
    to: meetup.localGuide.email,
    subject: `${travelerName} wants to meet you`,
    react: MeetupRequested({
      name: getDisplayName(meetup.localGuide),
      travelerName,
      availability: formatDateRange(meetup.availableFrom, meetup.availableUntil),
      message: meetup.messages[0]?.body ?? '',
      url: appUrl(`/local/requests/${meetup.id}`)
    })
  })
}

/** 2. To the traveler: the local guide accepted their request. */
export async function sendMeetupAcceptedEmail(meetupId: string) {
  const meetup = await getMeetupForEmail(meetupId)
  const localGuideName = getDisplayName(meetup.localGuide)

  await sendEmailSafely({
    to: meetup.traveler.email,
    subject: `${localGuideName} accepted your request`,
    react: MeetupRequestAccepted({
      name: getDisplayName(meetup.traveler),
      localGuideName,
      url: appUrl(meetupPath('traveler', meetup.id))
    })
  })
}

/** 3. To the traveler: the local guide declined their request. */
export async function sendMeetupDeclinedEmail(meetupId: string, note?: string) {
  const meetup = await getMeetupForEmail(meetupId)
  const localGuideName = getDisplayName(meetup.localGuide)

  await sendEmailSafely({
    to: meetup.traveler.email,
    subject: `${localGuideName} can't meet this time`,
    react: MeetupRequestDeclined({
      name: getDisplayName(meetup.traveler),
      localGuideName,
      note,
      url: appUrl('/traveler/discover')
    })
  })
}

/** 4. To the other person: `proposerRole` proposed a time and place. */
export async function sendMeetupTimeProposedEmail(meetupId: string, proposerRole: MeetupRole) {
  const meetup = await getMeetupForEmail(meetupId)
  if (!meetup.proposedFor || !meetup.proposedMeetingPoint) return
  const { me, other, otherRole } = people(meetup, proposerRole)
  const proposerName = getDisplayName(me)

  await sendEmailSafely({
    to: other.email,
    subject: `${proposerName} proposed a time to meet`,
    react: MeetupTimeProposed({
      name: getDisplayName(other),
      proposerName,
      when: formatMeetupTime(meetup.proposedFor, meetup.location),
      meetingPoint: meetup.proposedMeetingPoint,
      language: meetup.proposedLanguageCode ? getLanguageName(meetup.proposedLanguageCode) : '—',
      url: appUrl(meetupPath(otherRole, meetup.id))
    })
  })
}

/** 5. To both people: the meetup is scheduled. */
export async function sendMeetupScheduledEmails(meetupId: string) {
  const meetup = await getMeetupForEmail(meetupId)
  if (!meetup.scheduledFor || !meetup.meetingPoint) return
  const when = formatMeetupTime(meetup.scheduledFor, meetup.location)

  for (const role of ['traveler', 'localGuide'] as const) {
    const { me, other } = people(meetup, role)
    const otherName = getDisplayName(other)
    await sendEmailSafely({
      to: me.email,
      subject: `Your meetup with ${otherName} is scheduled`,
      react: MeetupScheduled({
        name: getDisplayName(me),
        otherName,
        when,
        meetingPoint: meetup.meetingPoint,
        city: meetup.location.name,
        language: meetup.practiceLanguageCode ? getLanguageName(meetup.practiceLanguageCode) : '—',
        url: appUrl(meetupPath(role, meetup.id))
      })
    })
  }
}

/** 6. To the other person: `cancelerRole` canceled the request or the meetup. */
export async function sendMeetupCanceledEmail(meetupId: string, cancelerRole: MeetupRole) {
  const meetup = await getMeetupForEmail(meetupId)
  const { me, other, otherRole } = people(meetup, cancelerRole)
  const cancelerName = getDisplayName(me)

  await sendEmailSafely({
    to: other.email,
    subject: `${cancelerName} canceled your meetup`,
    react: MeetupCanceled({
      name: getDisplayName(other),
      cancelerName,
      url: appUrl(meetupPath(otherRole, meetup.id))
    })
  })
}
