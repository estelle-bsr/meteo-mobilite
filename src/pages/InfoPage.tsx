import { Building2, Globe, Info, Megaphone, Moon, PartyPopper, School, Sun } from 'lucide-react'
import { LoadingArea } from '../components/Feedback'
import { QueryFreshness } from '../components/Freshness'
import { Panel } from '../components/Panel'
import { QueryContent } from '../components/QueryContent'
import { usePublicHolidays, useSchoolHolidays } from '../hooks/queries'
import { useClock } from '../hooks/useClock'
import {
  daysBetween,
  formatDaysUntil,
  formatLongDay,
  parisDate,
  schoolHolidays,
  upcomingHolidays,
} from '../lib/calendar'
import { formatClock } from '../lib/format'
import type { KioskConfig, Office } from '../lib/kioskConfig'
import { formatOffset, isOfficeHours, utcOffsetMinutes } from '../lib/offices'
import styles from './InfoPage.module.css'

const HOLIDAYS_SHOWN = 4
const SCHOOL_PERIODS_SHOWN = 3

/**
 * Welcome message and announcements; dated announcements disappear once their date has passed.
 * @param props Configuration and today's date in Paris.
 * @returns The card.
 */
function Welcome({ config, today }: { config: KioskConfig; today: string }) {
  const announcements = config.announcements.filter((item) => !item.date || item.date >= today)
  return (
    <section aria-label="Annonces" className={styles.welcome}>
      <div>
        <p className={styles.organisation}>
          <Building2 aria-hidden /> {config.organisation}
        </p>
        <h1 className={styles.welcomeText}>{config.welcome}</h1>
      </div>
      <ul className={styles.announcements}>
        {announcements.length === 0 && <li className={styles.disabled}>Aucune annonce pour le moment.</li>}
        {announcements.map((item) => (
          <li key={item.title} className={styles.announcement}>
            <p className={styles.announcementTitle}>
              <Megaphone className={styles.announcementIcon} aria-hidden />
              {item.title}
            </p>
            {item.date && (
              <p
                className={styles.announcementDate}
              >{`${formatLongDay(item.date)} · ${formatDaysUntil(daysBetween(today, item.date))}`}</p>
            )}
            {item.text && <p className={styles.announcementText}>{item.text}</p>}
          </li>
        ))}
      </ul>
      {config.demo && (
        <p className={styles.demoNotice}>
          <Info aria-hidden /> Contenu de démonstration. Chaque entreprise le remplace dans le fichier
          kiosk.config.json, sans modifier le code.
        </p>
      )}
    </section>
  )
}

/**
 * Local time of one office, offset from the kiosk and working hours.
 * @param props Office, current instant and UTC offset of the kiosk (minutes).
 * @returns The office card.
 */
function OfficeClock({ office, now, homeOffset }: { office: Office; now: Date; homeOffset: number }) {
  const open = isOfficeHours(now, office.timeZone)
  return (
    <li className={styles.office}>
      <span className={styles.officeHeader}>
        <span className={styles.officeName}>{office.name}</span>
        {open ? (
          <Sun className={styles.day} aria-label="Heures de bureau" />
        ) : (
          <Moon className={styles.night} aria-label="Hors heures de bureau" />
        )}
      </span>
      <span className={styles.officeTime}>{formatClock(now, office.timeZone)}</span>
      <span className={styles.officeStatus}>
        {formatOffset(utcOffsetMinutes(now, office.timeZone) - homeOffset)} ·{' '}
        <span className={open ? styles.open : undefined}>{open ? 'Au bureau' : 'Hors bureau'}</span>
      </span>
    </li>
  )
}

/**
 * Upcoming public holidays, with possible long weekends.
 * @param props Today's date in Paris.
 * @returns The panel.
 */
function PublicHolidays({ today }: { today: string }) {
  const holidays = usePublicHolidays()
  return (
    <Panel
      title="Jours fériés"
      icon={<PartyPopper aria-hidden />}
      action={<QueryFreshness query={holidays} source="api.gouv.fr" />}
      className={styles.holidays}
    >
      <QueryContent
        query={holidays}
        compact
        loading={<LoadingArea label="Chargement des jours fériés…" className={styles.loading} />}
      >
        {(all) => (
          <ul className={styles.dateList}>
            {upcomingHolidays(all, today, HOLIDAYS_SHOWN).map((holiday) => (
              <li key={holiday.date} className={styles.dateRow}>
                <span className={styles.dateTexts}>
                  <span className={styles.dateName}>{holiday.name}</span>
                  <span className={styles.dateDetail}>{formatLongDay(holiday.date)}</span>
                </span>
                <span className={styles.countdown}>
                  {formatDaysUntil(holiday.daysUntil)}
                  {holiday.bridge && <span className={styles.bridge}>Pont possible</span>}
                </span>
              </li>
            ))}
          </ul>
        )}
      </QueryContent>
    </Panel>
  )
}

/**
 * List of school holiday periods.
 * @param props Raw records and today's date in Paris.
 * @returns The list.
 */
function SchoolPeriodList({ records, today }: { records: Parameters<typeof schoolHolidays>[0]; today: string }) {
  return (
    <ul className={styles.dateList}>
      {schoolHolidays(records, today, SCHOOL_PERIODS_SHOWN).map((period) => (
        <li key={period.start} className={styles.dateRow}>
          <span className={styles.dateTexts}>
            <span className={styles.dateName}>{period.name}</span>
            <span
              className={styles.dateDetail}
            >{`Du ${formatLongDay(period.start)} · reprise le ${formatLongDay(period.end)}`}</span>
          </span>
          <span className={styles.countdown}>
            {period.current ? <span className={styles.current}>En cours</span> : formatDaysUntil(period.daysUntil)}
          </span>
        </li>
      ))}
    </ul>
  )
}

/**
 * Current and upcoming school holidays of the configured zone.
 * @param props School zone (null: hidden) and today's date in Paris.
 * @returns The panel.
 */
function SchoolHolidays({ zone, today }: { zone: KioskConfig['schoolZone']; today: string }) {
  const school = useSchoolHolidays(zone)
  if (!zone) {
    return (
      <Panel title="Vacances scolaires" icon={<School aria-hidden />} className={styles.school}>
        <p className={styles.disabled}>Non affichées (désactivées dans la configuration).</p>
      </Panel>
    )
  }
  return (
    <Panel
      title={`Vacances scolaires · ${zone}`}
      icon={<School aria-hidden />}
      action={<QueryFreshness query={school} source="Éducation nationale" />}
      className={styles.school}
    >
      <QueryContent
        query={school}
        compact
        loading={<LoadingArea label="Chargement des vacances…" className={styles.loading} />}
      >
        {(records) => <SchoolPeriodList records={records} today={today} />}
      </QueryContent>
    </Panel>
  )
}

/**
 * Company information page: announcements, offices around the world, public and school holidays.
 * @param props Configuration and time zone of the kiosk (reference of the time offsets).
 * @returns The page.
 */
export function InfoPage({ config, homeTimeZone = 'Europe/Paris' }: { config: KioskConfig; homeTimeZone?: string }) {
  const now = useClock()
  const today = parisDate(now)
  const homeOffset = utcOffsetMinutes(now, homeTimeZone)
  return (
    <div className={styles.page}>
      <Welcome config={config} today={today} />
      <Panel title="Nos bureaux" icon={<Globe aria-hidden />} className={styles.offices}>
        <ul className={styles.officeList}>
          {config.offices.map((office) => (
            <OfficeClock key={office.name} office={office} now={now} homeOffset={homeOffset} />
          ))}
        </ul>
      </Panel>
      <PublicHolidays today={today} />
      <SchoolHolidays zone={config.schoolZone} today={today} />
    </div>
  )
}
