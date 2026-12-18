import type { NextRequest } from 'next/server'

const AGENTS_DE_PARE_FEU = [
  /Bitdefender/,
  /Kaspersky/,
  /Norton/,
  /McAfee/,
  /Trend Micro/,
  /Sophos/,
  /F-Secure/,
  /Avast/,
  /Avira/,
  /Comodo/,
  /Stormshield/,
  /Fortinet/,
  /FortiGate/,
  /Palo Alto/,
  /Cisco/,
  /Check Point/,
  /Juniper/,
  /Symantec/,
  /Webroot/,
  /ESET/,
  /Barracuda/,
  /SonicWall/,
  /FireEye/,
  /WatchGuard/,
  /Cyberoam/,
  /Dr.Web/,
  /Panda Security/,
]

const AGENTS_DE_MESSAGERIE = [
  /Outlook/,
  /Microsoft Outlook/,
  /Microsoft Office/,
  /Windows NT [\d.]+; WOW64; Microsoft Outlook/,
  /MSOffice/,
  /Thunderbird/,
  /Apple Mail/,
  /Mail/,
  /Gmail/,
  /YahooMail/,
  /YahooMobile/,
  /Mailbird/,
  /eM Client/,
  /Zoho Mail/,
  /Airmail/,
  /Postbox/,
  /Spark/,
  /Mailspring/,
  /The Bat!/,
  /Foxmail/,
  /BlueMail/,
  /Claws Mail/,
  /SeaMonkey/,
  /IncrediMail/,
  /K-9 Mail/,
  /AquaMail/,
  /ProtonMail/,
  /Tutanota/,
  /Newton Mail/,
  /Canary Mail/,
  /FastMail/,
]

export const isFirewallUserAgent = (request: NextRequest): boolean => {
  const userAgent = request.headers.get('user-agent') || ''

  const isFirewall = AGENTS_DE_PARE_FEU.some((pattern) =>
    pattern.test(userAgent),
  )
  const isMailClient = AGENTS_DE_MESSAGERIE.some((pattern) =>
    pattern.test(userAgent),
  )

  return isFirewall || isMailClient
}
