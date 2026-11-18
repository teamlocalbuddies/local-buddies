import { MessageForm } from '@/components/meetups/message-form'
import { getDisplayName } from '@/lib/display-name'
import { formatDateTime } from '@/lib/format'
import { canChat, type MeetupDetail } from '@/lib/meetups'
import { cn } from '@/lib/utils'
import { sendMeetupMessageAction } from '@/server/actions/meetups'

type MeetupChatProps = {
  meetup: MeetupDetail
  viewerId: string
}

// All messages of a meetup (oldest first) and a form to send a new one.
export function MeetupChat({ meetup, viewerId }: MeetupChatProps) {
  const names: Record<string, string> = {
    [meetup.traveler.id]: getDisplayName(meetup.traveler),
    [meetup.localGuide.id]: getDisplayName(meetup.localGuide)
  }

  return (
    <section className="grid gap-3 rounded-xl border bg-card p-4">
      <h2 className="text-lg font-semibold">Messages</h2>
      {meetup.messages.length === 0 ? (
        <p className="text-sm text-muted-foreground">No messages yet.</p>
      ) : (
        <ul className="grid gap-2">
          {meetup.messages.map((message) => {
            const isMine = message.senderId === viewerId
            return (
              <li
                key={message.id}
                className={cn(
                  'grid max-w-[85%] gap-1 rounded-xl px-3 py-2',
                  isMine ? 'justify-self-end bg-primary/10' : 'justify-self-start bg-muted'
                )}
              >
                <p className="text-xs font-medium text-muted-foreground">
                  {isMine ? 'You' : names[message.senderId]} · {formatDateTime(message.createdAt)}
                </p>
                <p className="text-sm whitespace-pre-line">{message.body}</p>
              </li>
            )
          })}
        </ul>
      )}
      {canChat(meetup.status) ? (
        <MessageForm action={sendMeetupMessageAction.bind(null, meetup.id)} />
      ) : (
        <p className="text-sm text-muted-foreground">
          {meetup.status === 'PENDING'
            ? 'Chat opens after the request is accepted.'
            : 'This chat is closed.'}
        </p>
      )}
    </section>
  )
}
