const SPECIALTY_PLACEHOLDERS: Record<string, string> = {
  Vancouver: 'e.g. I can show you around the Stanley Park seawall, Gastown and North Shore hikes.',
  Toronto:
    'e.g. I can show you around Kensington Market vintage stores, Chinatown dim sum and the Distillery District.',
  Victoria: 'e.g. I can show you around the Inner Harbour, whale watching and afternoon tea.',
  Montreal:
    'e.g. I can show you around Mile End bagel shops, Plateau cafés and Mount Royal lookouts.',
  'Quebec City':
    'e.g. I can show you around Old Quebec’s walls, Petit-Champlain and Montmorency Falls.',
  Ottawa:
    'e.g. I can show you around Parliament Hill, ByWard Market and skating on the Rideau Canal.',
  Calgary:
    'e.g. I can show you around Inglewood breweries, Stampede history and Kananaskis day trips.',
  Banff: 'e.g. I can show you around Lake Louise canoeing, Johnston Canyon and Banff hot springs.',
  Halifax:
    'e.g. I can show you around waterfront lobster rolls, the Citadel and Peggy’s Cove lighthouse.',
  Tokyo:
    'e.g. I can show you around Asakusa’s Senso-ji, Yanaka’s temples and traditional craft shops.',
  Kanagawa:
    'e.g. I can show you around Kamakura temple hopping, the Great Buddha and Enoshima island.',
  Osaka: 'e.g. I can show you around Dotonbori takoyaki, Shinsekai kushikatsu and Osaka Castle.',
  Kyoto: 'e.g. I can show you around Fushimi Inari shrine, Gion at dusk and matcha tea in Uji.',
  Hyogo: 'e.g. I can show you around Kobe beef, Kitano’s Western houses and Himeji Castle.',
  Hokkaido: 'e.g. I can show you around Sapporo ramen, the Otaru canal and Niseko powder snow.',
  Miyagi: 'e.g. I can show you around Sendai gyutan, Matsushima Bay islands and Akiu onsen.',
  Aichi: 'e.g. I can show you around Nagoya miso katsu, Atsuta Shrine and the Toyota museums.',
  Fukuoka: 'e.g. I can show you around Nakasu yatai stalls, Hakata ramen and Dazaifu Tenmangu.',
  Hiroshima:
    'e.g. I can show you around the Peace Memorial, okonomiyaki and Miyajima’s floating torii.',
  Ishikawa:
    'e.g. I can show you around Kanazawa’s Kenroku-en garden, Higashi Chaya teahouses and gold leaf crafts.',
  Okinawa: 'e.g. I can show you around Naha’s Kokusai Street, Kerama snorkeling and Okinawan soba.',
  Seoul:
    'e.g. I can show you around Bukchon hanok alleys, Gyeongbokgung palace and Ikseon-dong cafés.',
  Busan:
    'e.g. I can show you around Haeundae beach, Gamcheon Culture Village and Jagalchi seafood.',
  Jeju: 'e.g. I can show you around the Olle trails, Hallasan volcano and haenyeo diver culture.',
  Gyeongbuk:
    'e.g. I can show you around Gyeongju’s Bulguksa, royal tombs and Andong’s Hahoe Village.',
  Gyeonggi: 'e.g. I can show you around Suwon’s Hwaseong Fortress, Suwon galbi and the DMZ.',
  Incheon: 'e.g. I can show you around Chinatown jjajangmyeon, Songdo Central Park and Wolmido.',
  'Rio de Janeiro': 'e.g. I can show you around Santa Teresa, samba in Lapa and Ipanema beach.',
  'São Paulo':
    'e.g. I can show you around Vila Madalena street art, Mercadão and Avenida Paulista.',
  Florianópolis: 'e.g. I can show you around Lagoa da Conceição, Joaquina surf and fresh oysters.',
  'Foz do Iguaçu':
    'e.g. I can show you around Iguaçu Falls from the Brazilian side and the Itaipu Dam.',
  'Belo Horizonte': 'e.g. I can show you around mineiro cooking, Niemeyer’s Pampulha and Inhotim.',
  Salvador: 'e.g. I can show you around Pelourinho, capoeira circles and acarajé stands.',
  Recife: 'e.g. I can show you around Recife Antigo, frevo dancing and colonial Olinda.',
  Manaus:
    'e.g. I can show you around Amazon river tours, Teatro Amazonas and the Meeting of the Waters.',
  'Mexico City':
    'e.g. I can show you around Roma taquerías, Frida Kahlo’s Coyoacán and Xochimilco.',
  Guadalajara: 'e.g. I can show you around Tlaquepaque mariachi, tortas ahogadas and Tequila town.',
  Oaxaca: 'e.g. I can show you around mezcal bars, mole tasting and Monte Albán ruins.',
  'San Miguel de Allende':
    'e.g. I can show you around the Parroquia, Fábrica La Aurora galleries and rooftop bars.',
  Puebla: 'e.g. I can show you around Talavera pottery, mole poblano and the Cholula pyramid.',
  Cancún: 'e.g. I can show you around cenote swims, Isla Mujeres snorkeling and Chichén Itzá.',
  Mérida: 'e.g. I can show you around Paseo de Montejo, cochinita pibil and Uxmal ruins.',
  'Puerto Vallarta':
    'e.g. I can show you around the Malecón, Zona Romántica and Banderas Bay boat trips.'
}

const DEFAULT_SPECIALTY_PLACEHOLDER =
  'e.g. I can show you around my favorite local eats, hidden gems and walks.'

export function getSpecialtyPlaceholder(locationName?: string | null) {
  return (locationName && SPECIALTY_PLACEHOLDERS[locationName]) || DEFAULT_SPECIALTY_PLACEHOLDER
}
