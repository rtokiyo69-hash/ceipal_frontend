import * as XLSX from 'xlsx';
import {
  BUSINESS_UNITS,
  INITIAL_TEAMS,
  SECURITY_ROLES,
  SecurityUserItem,
  TEAM_HIERARCHY_USER_POOL,
  USER_GROUPS,
  USER_TIMEZONES
} from '../securityMockData';

/**
 * Exact 24-column header definition from Ceipal's `users_import_sample_template.xlsx`
 * (`Sample Template` sheet), including exact header spelling/typos for 1:1 round-trip compatibility.
 */
export const USER_IMPORT_TEMPLATE_HEADERS = [
  'First Name',
  'Middle Name',
  'Last Name',
  'Nick Name',
  'Contact Number',
  'Location',
  'Date of Birth(mm/dd/Year)',
  'Date Of Joining(mm/dd/Year)',
  'Time Zone',
  'IP Restrictions',
  'Employee Id',
  'Office Number',
  'Extn Number',
  'Direct Number',
  'Email Id',
  'Accessble Business Unit',
  'Default Business Unit',
  'BU Admin',
  'Admin Privilege(Yes/No)',
  'Role',
  'Group',
  'Reporting To',
  'Team name',
  'Create Commission Automatically When Recruiter Selected In Placement(Yes/No)'
] as const;

export const REQUIRED_USER_IMPORT_HEADERS = [
  'First Name',
  'Nick Name',
  'Date Of Joining(mm/dd/Year)',
  'Email Id',
  'Accessble Business Unit',
  'Default Business Unit',
  'Role'
] as const;

export const SAMPLE_TEMPLATE_ROW: (string | number)[] = [
  'xyzxxxxxxx',
  'xyzxxxxxxx',
  'xyzxxxxxxx',
  'xyzxxxxxxx',
  123456,
  'xyzxxxxxxx',
  '03/25/1991',
  '12/26/2020',
  '(UTC +11:00 )Kosrae',
  '123.45.67-98.76.54',
  4122,
  '123xyz',
  '123xyz',
  'abcxxxx',
  'sample@sample.com',
  'Bu1,Bu2,Bu3,Bu4',
  'Bu2',
  'Bu2,Bu3',
  'Yes',
  'Administrator',
  'Group1,Group2,Group3',
  'Reportingtoname',
  'Team1,Team2,Team3',
  'Yes'
];

export const SAMPLE_USER_UPLOAD_RULES: (string | number)[][] = [
  ['Field Type/Name', 'Format', 'Sample Value', 'Comments'],
  ['Text', 'text', 'abcxxxx', ''],
  ['Date', 'mm/dd/Year', '3/25/2025', ''],
  ['Drop down', 'single value', 'abcxxx', 'value must macth with the system value'],
  [
    'Multip Dropdown',
    'value with coma separeate',
    'abcxxx,defxxx,xyzxxx',
    'value must macth with the system value'
  ],
  [
    'Radio Buton',
    'Option Value(Male/Female)',
    'Male',
    'value must macth with the system value'
  ],
  ['ON/OFF', 'Yes/No', 'Yes', ''],
  ['Check Box', 'Yes/No', 'No', ''],
  [
    'Multiple Checkbox',
    'value with coma separeate',
    'abcxxx,defxxx,xyzxxx',
    'value must macth with the system value'
  ],
  ['Percentage', 'Number Only', 12, "don't mention any % symbols with the value"],
  ['Number', 'Number Only', 1234, ''],
  [
    'Default Businees Unit',
    '',
    '',
    'Default businees unit value should be fall,under given Accessable business unit value'
  ],
  [
    'BU Admin',
    '',
    '',
    'BU Admin value should be fall,under given Accessable business unit value && Role should not have admin previlizes'
  ]
];

/** Exact `Time Zones` sheet entries from Ceipal `users_import_sample_template.xlsx`. */
export const CEIPAL_TIME_ZONES: string[] = [
  '(UTC +11:00 )Kosrae',
  '(UTC +11:00)Efate',
  '(UTC +13:00)Enderbury',
  '(UTC +13:00)Fakaofo',
  '(UTC +13:00)Tongatapu',
  '(UTC +14:00)Kiritimati',
  '(UTC +1:00)Faroe',
  '(UTC +1:00)Ndjamena',
  '(UTC +6:00)/Chagos',
  '(UTC -10:00)Rarotonga',
  '(UTC -2:00 )Noronha',
  '(UTC -4:00)St_Kitts',
  '(UTC -4:00)St_Lucia',
  '(UTC+0.0) Abidjan',
  '(UTC+0.0) Accra',
  '(UTC+0.0) Bamako',
  '(UTC+0.0) Banjul',
  '(UTC+0.0) Bissau',
  '(UTC+0.0) Conakry',
  '(UTC+0.0) Dakar',
  '(UTC+0.0) Freetown',
  '(UTC+0.0) Lome',
  '(UTC+0.0) Monrovia',
  '(UTC+0.0) Nouakchott',
  '(UTC+0.0) Ouagadougou',
  '(UTC+0.0) Reykjavik',
  '(UTC+0.0) Sao_Tome',
  '(UTC+05:30) Chennai, Koltaka, Mumbai, New Del',
  '(UTC+09:00) Dili',
  '(UTC+0:00) Canary',
  '(UTC+0:00) Madeira',
  '(UTC+0:00) St_Helena',
  '(UTC+1.0) Algiers',
  '(UTC+1.0) Bangui',
  '(UTC+1.0) Brazzaville',
  '(UTC+1.0) Douala',
  '(UTC+1.0) Dublin',
  '(UTC+1.0) Guernsey',
  '(UTC+1.0) Isle_of_Man',
  '(UTC+1.0) Kinshasa',
  '(UTC+1.0) Lagos',
  '(UTC+1.0) Libreville',
  '(UTC+1.0) Lisbon',
  '(UTC+1.0) London',
  '(UTC+1.0) Luanda',
  '(UTC+1.0) Malabo',
  '(UTC+1.0) Niamey',
  '(UTC+1.0) Porto-Novo',
  '(UTC+1.0) Tunis',
  '(UTC+10.0) Brisbane',
  '(UTC+10.0) Hobart',
  '(UTC+10.0) Melbourne',
  '(UTC+10.0) Port_Moresby',
  '(UTC+10.0) Sydney',
  '(UTC+10:00) Canberra, Melbourne, Sydney',
  '(UTC+10:00) Guam',
  '(UTC+10:00) Truk',
  '(UTC+10:00) Vladivostok',
  '(UTC+11.0) Ponape',
  '(UTC+11:00) Guadalcanal',
  '(UTC+11:00) Magadan',
  '(UTC+11:00) Norfolk',
  '(UTC+12.0) Auckland',
  '(UTC+12.0) Funafuti',
  '(UTC+12.0) Majuro',
  '(UTC+12.0) Tarawa',
  '(UTC+12:00) Fiji',
  '(UTC+12:00) Kamchatka',
  '(UTC+12:00) Nauru',
  '(UTC+13.0) Apia',
  '(UTC+13:00)Tongatapu',
  '(UTC+1:00) Casablanca',
  '(UTC+1:00) El_Aaiun',
  '(UTC+1:00) Vatican',
  '(UTC+1:00)Ndjamena',
  '(UTC+2.0) Amsterdam',
  '(UTC+2.0) Andorra',
  '(UTC+2.0) Belgrade',
  '(UTC+2.0) Berlin',
  '(UTC+2.0) Blantyre',
  '(UTC+2.0) Bratislava',
  '(UTC+2.0) Brussels',
  '(UTC+2.0) Budapest',
  '(UTC+2.0) Bujumbura',
  '(UTC+2.0) Cairo',
  '(UTC+2.0) Ceuta',
  '(UTC+2.0) Copenhagen',
  '(UTC+2.0) Gaborone',
  '(UTC+2.0) Gibraltar',
  '(UTC+2.0) Harare',
  '(UTC+2.0) Johannesburg',
  '(UTC+2.0) Kigali',
  '(UTC+2.0) Ljubljana',
  '(UTC+2.0) Lubumbashi',
  '(UTC+2.0) Lusaka',
  '(UTC+2.0) Luxembourg',
  '(UTC+2.0) Madrid',
  '(UTC+2.0) Malta',
  '(UTC+2.0) Maputo',
  '(UTC+2.0) Maseru',
  '(UTC+2.0) Mbabane',
  '(UTC+2.0) Monaco',
  '(UTC+2.0) Oslo',
  '(UTC+2.0) Paris',
  '(UTC+2.0) Podgorica',
  '(UTC+2.0) Prague',
  '(UTC+2.0) Rome',
  '(UTC+2.0) San_Marino',
  '(UTC+2.0) Sarajevo',
  '(UTC+2.0) Skopje',
  '(UTC+2.0) Stockholm',
  '(UTC+2.0) Tirane',
  '(UTC+2.0) Tripoli',
  '(UTC+2.0) Vaduz',
  '(UTC+2.0) Vienna',
  '(UTC+2.0) Warsaw',
  '(UTC+2.0) Zagreb',
  '(UTC+2.0) Zurich',
  '(UTC+2:00) Gaza',
  '(UTC+2:00) Kaliningrad',
  '(UTC+2:00) Khartoum',
  '(UTC+2:00) Windhoek',
  '(UTC+3.0) Addis_Ababa',
  '(UTC+3.0) Aden',
  '(UTC+3.0) Amman',
  '(UTC+3.0) Antananarivo',
  '(UTC+3.0) Asmara',
  '(UTC+3.0) Athens',
  '(UTC+3.0) Baghdad',
  '(UTC+3.0) Bahrain',
  '(UTC+3.0) Beirut',
  '(UTC+3.0) Bucharest',
  '(UTC+3.0) Chisinau',
  '(UTC+3.0) Damascus',
  '(UTC+3.0) Dar_es_Salaam',
  '(UTC+3.0) Djibouti',
  '(UTC+3.0) Helsinki',
  '(UTC+3.0) Istanbul',
  '(UTC+3.0) Jerusalem',
  '(UTC+3.0) Kampala',
  '(UTC+3.0) Kiev',
  '(UTC+3.0) Kuwait',
  '(UTC+3.0) Mayotte',
  '(UTC+3.0) Minsk',
  '(UTC+3.0) Mogadishu',
  '(UTC+3.0) Nairobi',
  '(UTC+3.0) Nicosia',
  '(UTC+3.0) Qatar',
  '(UTC+3.0) Riga',
  '(UTC+3.0) Riyadh',
  '(UTC+3.0) Sofia',
  '(UTC+3.0) Tallinn',
  '(UTC+3.0) Vilnius',
  '(UTC+3:00) Comoro',
  '(UTC+3:00) Moscow',
  '(UTC+3:30) Tehran',
  '(UTC+4.0) Dubai',
  '(UTC+4.0) Mauritius',
  '(UTC+4.0) Muscat',
  '(UTC+4.0) Samara',
  '(UTC+4.0) Tbilisi',
  '(UTC+4.0) Yerevan',
  '(UTC+4.30) Kabul',
  '(UTC+4:00) Baku',
  '(UTC+4:00) Mahe',
  '(UTC+4:00) Reunion',
  '(UTC+5.0) Aqtau',
  '(UTC+5.0) Aqtobe',
  '(UTC+5.0) Ashgabat',
  '(UTC+5.0) Dushanbe',
  '(UTC+5.0) Karachi',
  '(UTC+5.0) Maldives',
  '(UTC+5.0) Samarkand',
  '(UTC+5.50) Colombo',
  '(UTC+5.75) Kathmandu',
  '(UTC+5:00) Almaty',
  '(UTC+5:00) Kerguelen',
  '(UTC+5:00) Oral',
  '(UTC+5:00) Qyzylorda',
  '(UTC+5:00) Yekaterinburg',
  '(UTC+6.0) Bishkek',
  '(UTC+6.0) Dhaka',
  '(UTC+6.0) Thimphu',
  '(UTC+6.50) Rangoon',
  '(UTC+6:00) Omsk',
  '(UTC+6:30) Cocos',
  '(UTC+7.0) Bangkok',
  '(UTC+7.0) Ho_Chi_Minh',
  '(UTC+7.0) Jakarta',
  '(UTC+7.0) Novosibirsk',
  '(UTC+7.0) Phnom_Penh',
  '(UTC+7.0) Vientiane',
  '(UTC+7:00) Christmas',
  '(UTC+7:00) Hovd',
  '(UTC+7:00) Krasnoyarsk',
  '(UTC+8.0) Brunei',
  '(UTC+8.0) Choibalsan',
  '(UTC+8.0) Hong_Kong',
  '(UTC+8.0) Kuching',
  '(UTC+8.0) Manila',
  '(UTC+8.0) Perth',
  '(UTC+8.0) Singapore',
  '(UTC+8.0) Taipei',
  '(UTC+8.0) Ulaanbaatar',
  '(UTC+8:00) Irkutsk',
  '(UTC+8:00) Kuala Lumpur, Malaysia',
  '(UTC+8:00) Macau',
  '(UTC+8:00) Ujung_Pandang',
  '(UTC+9.0) Jayapura',
  '(UTC+9.0) Pyongyang',
  '(UTC+9.0) Seoul',
  '(UTC+9.0) Tokyo',
  '(UTC+9.30) Adelaide',
  '(UTC+9.30) Darwin',
  '(UTC+9:00) Palau',
  '(UTC+9:00) Yakutsk',
  '(UTC-04:00) Atlantic Standard Time (AST)',
  '(UTC-05:00) Eastern Time (US & Canada)',
  '(UTC-06:00) Central Time (US & Canada)',
  '(UTC-07:00) Mountain Time (US & Canada)',
  '(UTC-08:00) Pacific Time (US & Canada)',
  '(UTC-10.0) Honolulu',
  '(UTC-11.0) Niue',
  '(UTC-11.0) Pago_Pago',
  '(UTC-1:00) Azores',
  '(UTC-1:00) Cape_Verde',
  '(UTC-2.0) Miquelon',
  '(UTC-2:00) Godthab',
  '(UTC-2:00) South_Georgia',
  '(UTC-3.0) Araguaina',
  '(UTC-3.0) Argentina',
  '(UTC-3.0) Belem',
  '(UTC-3.0) Bermuda',
  '(UTC-3.0) Fortaleza',
  '(UTC-3.0) Goose_Bay',
  '(UTC-3.0) Halifax',
  '(UTC-3.0) Maceio',
  '(UTC-3.0) Montevideo',
  '(UTC-3.0) Paramaribo',
  '(UTC-3.0) Recife',
  '(UTC-3.0) Sao_Paulo',
  '(UTC-3:00) Bahia',
  '(UTC-3:00) Stanley',
  '(UTC-4.0) Anguilla',
  '(UTC-4.0) Aruba',
  '(UTC-4.0) Asuncion',
  '(UTC-4.0) Barbados',
  '(UTC-4.0) Boa_Vista',
  '(UTC-4.0) Campo_Grande',
  '(UTC-4.0) Cuiaba',
  '(UTC-4.0) Dominica',
  '(UTC-4.0) Grand_Turk',
  '(UTC-4.0) Grenada',
  '(UTC-4.0) Guyana',
  '(UTC-4.0) Havana',
  '(UTC-4.0) La_Paz',
  '(UTC-4.0) Manaus',
  '(UTC-4.0) Martinique',
  '(UTC-4.0) Montreal',
  '(UTC-4.0) Montserrat',
  '(UTC-4.0) Nassau',
  '(UTC-4.0) Port-au-Prince',
  '(UTC-4.0) Porto_Velho',
  '(UTC-4.0) Port_of_Spain',
  '(UTC-4.0) Santiago',
  '(UTC-4.0) Santo_Domingo',
  '(UTC-4.0) Toronto',
  '(UTC-4:00) Antigua',
  '(UTC-4:00) Caracas',
  '(UTC-4:00) Curacao',
  '(UTC-4:00) Guadeloupe',
  '(UTC-4:00) Puerto_Rico',
  '(UTC-4:00) St_Thomas',
  '(UTC-4:00) St_Vincent',
  '(UTC-4:00) Tortola',
  '(UTC-4:00)St_Kitts',
  '(UTC-5.0) Bogota',
  '(UTC-5.0) Cancun',
  '(UTC-5.0) Cayman',
  '(UTC-5.0) Guayaquil',
  '(UTC-5.0) Jamaica',
  '(UTC-5.0) Lima',
  '(UTC-5.0) Panama',
  '(UTC-5.0) Rankin_Inlet',
  '(UTC-5.0) Rio_Branco',
  '(UTC-5.0) Winnipeg',
  '(UTC-6.0) Belize',
  '(UTC-6.0) Chihuahua',
  '(UTC-6.0) Costa_Rica',
  '(UTC-6.0) Edmonton',
  '(UTC-6.0) El_Salvador',
  '(UTC-6.0) Guatemala',
  '(UTC-6.0) Managua',
  '(UTC-6.0) Tegucigalpa',
  '(UTC-6.0) Yellowknife',
  '(UTC-6:00) Galapagos',
  '(UTC-6:00) Merida',
  '(UTC-6:00) Mexico_City',
  '(UTC-6:00) Monterrey',
  '(UTC-7.0) Hermosillo',
  '(UTC-7.0) Tijuana',
  '(UTC-7.0) Vancouver',
  '(UTC-7.0) Whitehorse',
  '(UTC-7:00) Mazatlan',
  '(UTC-8.0) Anchorage',
  '(UTC-8:00) Pitcairn'
];

export interface ParsedUserImportRow {
  rowNumber: number;
  fullName: string;
  email: string;
  role: string;
  defaultBusinessUnit: string;
  businessUnits: string[];
  status: 'valid' | 'error';
  errors: string[];
  user?: SecurityUserItem;
}

export interface UserImportParseResult {
  fileName: string;
  sheetName: string;
  totalDataRows: number;
  skippedSampleRow: boolean;
  missingHeaders: string[];
  rows: ParsedUserImportRow[];
  validUsers: SecurityUserItem[];
  errorCount: number;
  fatalError?: string;
}

const AVATAR_COLORS = ['#6366F1', '#0EA5E9', '#10B981', '#F59E0B', '#EC4899', '#8B5CF6'];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function formatActivityTimestamp(): string {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  const hh = String(now.getHours()).padStart(2, '0');
  const min = String(now.getMinutes()).padStart(2, '0');
  const ss = String(now.getSeconds()).padStart(2, '0');
  return `${dd}/${mm}/${yyyy} ${hh}:${min}:${ss}`;
}

function asTrimmedString(val: unknown): string {
  if (val === null || val === undefined) return '';
  return String(val).trim();
}

function splitCommaValues(raw: string): string[] {
  return raw
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

function parseYesNo(raw: string, fieldLabel: string, defaultVal = false): { value: boolean; error?: string } {
  if (!raw) return { value: defaultVal };
  const normalized = raw.trim().toLowerCase();
  if (normalized === 'yes') return { value: true };
  if (normalized === 'no') return { value: false };
  return {
    value: defaultVal,
    error: `${fieldLabel} must be Yes or No (received "${raw}")`
  };
}

function isValidCalendarDate(month: number, day: number, year: number): boolean {
  if (month < 1 || month > 12 || year < 1900 || year > 2100 || day < 1) return false;
  const check = new Date(year, month - 1, day);
  return (
    check.getFullYear() === year &&
    check.getMonth() === month - 1 &&
    check.getDate() === day
  );
}

function parseCeipalDate(
  val: unknown,
  fieldLabel: string
): { formatted: string; isoDate: string; error?: string } {
  if (val === null || val === undefined || String(val).trim() === '') {
    return { formatted: '', isoDate: '' };
  }

  const formatParts = (month: number, day: number, year: number) => {
    const mm = String(month).padStart(2, '0');
    const dd = String(day).padStart(2, '0');
    return {
      formatted: `${mm}/${dd}/${year}`,
      isoDate: `${year}-${mm}-${dd}`
    };
  };

  if (typeof val === 'number' && Number.isFinite(val)) {
    const parsed = XLSX.SSF.parse_date_code(val);
    if (parsed && isValidCalendarDate(parsed.m, parsed.d, parsed.y)) {
      return formatParts(parsed.m, parsed.d, parsed.y);
    }
    return { formatted: '', isoDate: '', error: `${fieldLabel} has an invalid Excel date serial` };
  }

  if (val instanceof Date && !Number.isNaN(val.getTime())) {
    return formatParts(val.getMonth() + 1, val.getDate(), val.getFullYear());
  }

  const text = String(val).trim();
  const match = text.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!match) {
    return {
      formatted: '',
      isoDate: '',
      error: `${fieldLabel} must follow mm/dd/Year format (e.g. 3/25/2025), received "${text}"`
    };
  }

  const month = Number(match[1]);
  const day = Number(match[2]);
  const year = Number(match[3]);
  if (!isValidCalendarDate(month, day, year)) {
    return {
      formatted: '',
      isoDate: '',
      error: `${fieldLabel} "${text}" is not a valid calendar date in mm/dd/Year format`
    };
  }

  return formatParts(month, day, year);
}

function findExactOrCaseInsensitive(target: string, candidates: readonly string[]): string | null {
  const normalized = target.trim().toLowerCase();
  const found = candidates.find((c) => c.trim().toLowerCase() === normalized);
  return found ?? null;
}

function normalizeTimezoneValue(raw: string): string | null {
  if (!raw) return USER_TIMEZONES[0];
  const exactSystem = findExactOrCaseInsensitive(raw, USER_TIMEZONES);
  if (exactSystem) return exactSystem;

  // Map Ceipal's India timezone spelling cleanly to the system select value when matched
  if (raw.trim().toLowerCase() === '(utc+05:30) chennai, koltaka, mumbai, new del') {
    return USER_TIMEZONES[0];
  }

  const ceipalMatch = findExactOrCaseInsensitive(raw, CEIPAL_TIME_ZONES);
  return ceipalMatch;
}

/**
 * Generates and downloads the 4-sheet Ceipal `users_import_sample_template.xlsx` workbook
 * (`Sample Template`, `Time Zones`, `Business Units`, `Sample User Upload Rules`).
 */
export function downloadUserImportTemplate(): void {
  const wb = XLSX.utils.book_new();

  const sampleSheetData: (string | number)[][] = [
    [...USER_IMPORT_TEMPLATE_HEADERS],
    [...SAMPLE_TEMPLATE_ROW]
  ];
  const sampleSheet = XLSX.utils.aoa_to_sheet(sampleSheetData);
  sampleSheet['!cols'] = USER_IMPORT_TEMPLATE_HEADERS.map((h) => ({
    wch: Math.max(18, h.length + 4)
  }));
  XLSX.utils.book_append_sheet(wb, sampleSheet, 'Sample Template');

  const tzSheetData: string[][] = [
    ['Time Zone Names'],
    ...CEIPAL_TIME_ZONES.map((tz) => [tz])
  ];
  const tzSheet = XLSX.utils.aoa_to_sheet(tzSheetData);
  tzSheet['!cols'] = [{ wch: 48 }];
  XLSX.utils.book_append_sheet(wb, tzSheet, 'Time Zones');

  const buSheetData: string[][] = [
    ['Business Unit Names'],
    ...BUSINESS_UNITS.map((bu) => [bu])
  ];
  const buSheet = XLSX.utils.aoa_to_sheet(buSheetData);
  buSheet['!cols'] = [{ wch: 32 }];
  XLSX.utils.book_append_sheet(wb, buSheet, 'Business Units');

  const rulesSheet = XLSX.utils.aoa_to_sheet(SAMPLE_USER_UPLOAD_RULES);
  rulesSheet['!cols'] = [{ wch: 24 }, { wch: 28 }, { wch: 24 }, { wch: 76 }];
  XLSX.utils.book_append_sheet(wb, rulesSheet, 'Sample User Upload Rules');

  XLSX.writeFile(wb, 'users_import_sample_template.xlsx');
}

/**
 * Parses an uploaded `.xlsx`, `.xls`, or `.csv` workbook matching the 24-column Ceipal
 * `Sample Template` structure and enforces all `Sample User Upload Rules` validations.
 */
export async function parseAndValidateUserImportFile(
  file: File,
  existingUsers: SecurityUserItem[]
): Promise<UserImportParseResult> {
  try {
    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer, { type: 'array' });

    if (!workbook.SheetNames.length) {
      return {
        fileName: file.name,
        sheetName: '',
        totalDataRows: 0,
        skippedSampleRow: false,
        missingHeaders: [],
        rows: [],
        validUsers: [],
        errorCount: 0,
        fatalError: 'The uploaded file does not contain any worksheet.'
      };
    }

    const sampleSheetName =
      workbook.SheetNames.find((s) => s.trim().toLowerCase() === 'sample template') ||
      workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sampleSheetName];
    const aoa = XLSX.utils.sheet_to_json<unknown[]>(worksheet, {
      header: 1,
      defval: '',
      raw: true
    });

    if (aoa.length === 0) {
      return {
        fileName: file.name,
        sheetName: sampleSheetName,
        totalDataRows: 0,
        skippedSampleRow: false,
        missingHeaders: [...REQUIRED_USER_IMPORT_HEADERS],
        rows: [],
        validUsers: [],
        errorCount: 0,
        fatalError: `Sheet "${sampleSheetName}" is empty.`
      };
    }

    const headerRow = aoa[0].map((cell) => asTrimmedString(cell));
    const headerIndexMap = new Map<string, number>();
    headerRow.forEach((h, idx) => {
      if (h) headerIndexMap.set(h.toLowerCase(), idx);
    });

    const missingHeaders = USER_IMPORT_TEMPLATE_HEADERS.filter(
      (expected) => !headerIndexMap.has(expected.toLowerCase())
    );

    const missingRequiredHeaders = REQUIRED_USER_IMPORT_HEADERS.filter(
      (req) => !headerIndexMap.has(req.toLowerCase())
    );

    if (missingRequiredHeaders.length > 0) {
      return {
        fileName: file.name,
        sheetName: sampleSheetName,
        totalDataRows: Math.max(0, aoa.length - 1),
        skippedSampleRow: false,
        missingHeaders: [...missingHeaders],
        rows: [],
        validUsers: [],
        errorCount: 0,
        fatalError: `Invalid template columns in "${sampleSheetName}". Missing required columns: ${missingRequiredHeaders.join(', ')}`
      };
    }

    const getCell = (row: unknown[], colName: (typeof USER_IMPORT_TEMPLATE_HEADERS)[number]): unknown => {
      const idx = headerIndexMap.get(colName.toLowerCase());
      return idx !== undefined ? row[idx] : '';
    };

    const existingEmails = new Set(existingUsers.map((u) => u.email.trim().toLowerCase()));
    const seenBatchEmails = new Set<string>();
    const roleNames = SECURITY_ROLES.map((r) => r.name);
    const roleByLower = new Map(SECURITY_ROLES.map((r) => [r.name.toLowerCase(), r]));
    const teamNames = INITIAL_TEAMS.map((t) => t.name);

    // Collect valid full names from existing directory + team pool + within-batch rows for Reporting To lookup
    const batchFullNames = aoa
      .slice(1)
      .map((r) =>
        [
          asTrimmedString(getCell(r, 'First Name')),
          asTrimmedString(getCell(r, 'Middle Name')),
          asTrimmedString(getCell(r, 'Last Name'))
        ]
          .filter(Boolean)
          .join(' ')
      )
      .filter(Boolean);
    const validManagerPool = Array.from(
      new Set([
        ...TEAM_HIERARCHY_USER_POOL,
        ...existingUsers.map((u) => u.name),
        ...batchFullNames,
        'SuperAdmin',
        'Unassigned'
      ])
    );

    const parsedRows: ParsedUserImportRow[] = [];
    const validUsers: SecurityUserItem[] = [];
    let skippedSampleRow = false;

    for (let i = 1; i < aoa.length; i++) {
      const rawRow = aoa[i] || [];
      const hasAnyValue = rawRow.some((cell) => asTrimmedString(cell) !== '');
      if (!hasAnyValue) continue;

      const rowNumber = i + 1;
      const firstName = asTrimmedString(getCell(rawRow, 'First Name'));
      const middleName = asTrimmedString(getCell(rawRow, 'Middle Name'));
      const lastName = asTrimmedString(getCell(rawRow, 'Last Name'));
      const nickName = asTrimmedString(getCell(rawRow, 'Nick Name'));
      const contactNumber = asTrimmedString(getCell(rawRow, 'Contact Number'));
      const workingLocation = asTrimmedString(getCell(rawRow, 'Location'));
      const dobRaw = getCell(rawRow, 'Date of Birth(mm/dd/Year)');
      const dojRaw = getCell(rawRow, 'Date Of Joining(mm/dd/Year)');
      const timeZoneRaw = asTrimmedString(getCell(rawRow, 'Time Zone'));
      const ipRestrictions = asTrimmedString(getCell(rawRow, 'IP Restrictions')) || 'No Restriction';
      const employeeId = asTrimmedString(getCell(rawRow, 'Employee Id'));
      const officeNumber = asTrimmedString(getCell(rawRow, 'Office Number'));
      const extnNumber = asTrimmedString(getCell(rawRow, 'Extn Number'));
      const directNumber = asTrimmedString(getCell(rawRow, 'Direct Number'));
      const email = asTrimmedString(getCell(rawRow, 'Email Id'));
      const accessibleBuRaw = asTrimmedString(getCell(rawRow, 'Accessble Business Unit'));
      const defaultBuRaw = asTrimmedString(getCell(rawRow, 'Default Business Unit'));
      const buAdminRaw = asTrimmedString(getCell(rawRow, 'BU Admin'));
      const adminPrivilegeRaw = asTrimmedString(getCell(rawRow, 'Admin Privilege(Yes/No)'));
      const roleRaw = asTrimmedString(getCell(rawRow, 'Role'));
      const groupRaw = asTrimmedString(getCell(rawRow, 'Group'));
      const reportingToRaw = asTrimmedString(getCell(rawRow, 'Reporting To'));
      const teamNameRaw = asTrimmedString(getCell(rawRow, 'Team name'));
      const autoCommissionRaw = asTrimmedString(
        getCell(rawRow, 'Create Commission Automatically When Recruiter Selected In Placement(Yes/No)')
      );

      // Skip Ceipal's built-in sample row cleanly if untouched
      if (
        email.toLowerCase() === 'sample@sample.com' &&
        firstName.toLowerCase() === 'xyzxxxxxxx'
      ) {
        skippedSampleRow = true;
        continue;
      }

      const errors: string[] = [];
      const fullName = [firstName, middleName, lastName].filter(Boolean).join(' ') || nickName || 'Unnamed User';

      if (!firstName) errors.push('First Name is required');
      if (!nickName) errors.push('Nick Name is required');

      if (!email) {
        errors.push('Email Id is required');
      } else if (!EMAIL_REGEX.test(email)) {
        errors.push(`Email Id "${email}" is not valid`);
      } else {
        const lowerEmail = email.toLowerCase();
        if (existingEmails.has(lowerEmail)) {
          errors.push(`Email Id "${email}" already exists in Users`);
        } else if (seenBatchEmails.has(lowerEmail)) {
          errors.push(`Duplicate Email Id "${email}" within uploaded sheet`);
        }
        seenBatchEmails.add(lowerEmail);
      }

      if (contactNumber && !/^[+\d\s()-]{5,20}$/.test(contactNumber)) {
        errors.push('Contact Number must be a numeric/phone value');
      }

      const dobParsed = parseCeipalDate(dobRaw, 'Date of Birth(mm/dd/Year)');
      if (dobParsed.error) errors.push(dobParsed.error);

      const dojParsed = parseCeipalDate(dojRaw, 'Date Of Joining(mm/dd/Year)');
      if (!asTrimmedString(dojRaw)) {
        errors.push('Date Of Joining(mm/dd/Year) is required');
      } else if (dojParsed.error) {
        errors.push(dojParsed.error);
      }

      const resolvedTimeZone = normalizeTimezoneValue(timeZoneRaw);
      if (timeZoneRaw && !resolvedTimeZone) {
        errors.push(`Time Zone "${timeZoneRaw}" must match a value in the Time Zones sheet`);
      }

      // Accessble Business Unit (Multi Dropdown, comma separated)
      const accessibleBuInputs = splitCommaValues(accessibleBuRaw);
      const resolvedBusinessUnits: string[] = [];
      if (accessibleBuInputs.length === 0) {
        errors.push('Accessble Business Unit is required');
      } else {
        const invalidBus: string[] = [];
        accessibleBuInputs.forEach((bu) => {
          const matched = findExactOrCaseInsensitive(bu, BUSINESS_UNITS);
          if (matched) {
            if (!resolvedBusinessUnits.includes(matched)) resolvedBusinessUnits.push(matched);
          } else {
            invalidBus.push(bu);
          }
        });
        if (invalidBus.length > 0) {
          errors.push(
            `Accessble Business Unit must match Business Units sheet (${BUSINESS_UNITS.join(', ')}); unknown: ${invalidBus.join(', ')}`
          );
        }
      }

      // Default Business Unit Rule: must fall under Accessble Business Unit
      let resolvedDefaultBu = defaultBuRaw;
      if (!defaultBuRaw) {
        errors.push('Default Business Unit is required');
      } else {
        const matchedSystemBu = findExactOrCaseInsensitive(defaultBuRaw, BUSINESS_UNITS);
        if (!matchedSystemBu) {
          errors.push(`Default Business Unit "${defaultBuRaw}" must match a system Business Unit`);
        } else {
          resolvedDefaultBu = matchedSystemBu;
          if (
            resolvedBusinessUnits.length > 0 &&
            !resolvedBusinessUnits.includes(matchedSystemBu)
          ) {
            errors.push(
              `Default Business Unit "${matchedSystemBu}" must be included in Accessble Business Unit`
            );
          }
        }
      }

      // Role (Single dropdown matching system role)
      let resolvedRole = roleRaw;
      let roleObj = roleRaw ? roleByLower.get(roleRaw.toLowerCase()) : undefined;
      if (!roleRaw) {
        errors.push('Role is required');
      } else if (!roleObj) {
        errors.push(`Role "${roleRaw}" does not match any configured system role (${roleNames.join(', ')})`);
      } else {
        resolvedRole = roleObj.name;
      }

      // Admin Privilege(Yes/No) ON/OFF
      const adminPrivParsed = parseYesNo(
        adminPrivilegeRaw,
        'Admin Privilege(Yes/No)',
        Boolean(roleObj?.hasAdminPrivileges)
      );
      if (adminPrivParsed.error) errors.push(adminPrivParsed.error);

      // BU Admin Rule:
      // 1) Must fall under given Accessble Business Unit value(s)
      // 2) Role / user should not have admin privileges
      const buAdminTokens =
        buAdminRaw && !['no', 'none'].includes(buAdminRaw.toLowerCase())
          ? splitCommaValues(buAdminRaw)
          : [];
      const resolvedBuAdmin: string[] = [];
      if (buAdminTokens.length > 0) {
        const unknownBuAdmins: string[] = [];
        const outsideAccessible: string[] = [];

        buAdminTokens.forEach((bu) => {
          const matched = findExactOrCaseInsensitive(bu, BUSINESS_UNITS);
          if (!matched) {
            unknownBuAdmins.push(bu);
          } else {
            if (
              resolvedBusinessUnits.length > 0 &&
              !resolvedBusinessUnits.includes(matched)
            ) {
              outsideAccessible.push(matched);
            }
            if (!resolvedBuAdmin.includes(matched)) resolvedBuAdmin.push(matched);
          }
        });

        if (unknownBuAdmins.length > 0) {
          errors.push(`BU Admin value(s) not found in system Business Units: ${unknownBuAdmins.join(', ')}`);
        }
        if (outsideAccessible.length > 0) {
          errors.push(
            `BU Admin value(s) (${outsideAccessible.join(', ')}) must fall under Accessble Business Unit`
          );
        }
        if (adminPrivParsed.value || roleObj?.hasAdminPrivileges) {
          errors.push(
            'BU Admin cannot be assigned when Role has Admin Privileges or Admin Privilege(Yes/No) is Yes'
          );
        }
      }

      // Group (Multiple Checkbox, comma separated)
      const resolvedGroups: string[] = [];
      if (groupRaw) {
        const invalidGroups: string[] = [];
        splitCommaValues(groupRaw).forEach((g) => {
          const matched = findExactOrCaseInsensitive(g, USER_GROUPS);
          if (matched) {
            if (!resolvedGroups.includes(matched)) resolvedGroups.push(matched);
          } else {
            invalidGroups.push(g);
          }
        });
        if (invalidGroups.length > 0) {
          errors.push(`Group must match system groups (${USER_GROUPS.join(', ')}); unknown: ${invalidGroups.join(', ')}`);
        }
      }

      // Reporting To (Single dropdown matching system users)
      let resolvedReporting = 'Unassigned';
      if (reportingToRaw) {
        const matchedManager = findExactOrCaseInsensitive(reportingToRaw, validManagerPool);
        if (!matchedManager) {
          errors.push(`Reporting To "${reportingToRaw}" does not match an existing user in the directory`);
        } else {
          resolvedReporting = matchedManager;
        }
      }

      // Team name (Multi dropdown, comma separated)
      const resolvedTeams: string[] = [];
      if (teamNameRaw) {
        const invalidTeams: string[] = [];
        splitCommaValues(teamNameRaw).forEach((t) => {
          const matched = findExactOrCaseInsensitive(t, teamNames);
          if (matched) {
            if (!resolvedTeams.includes(matched)) resolvedTeams.push(matched);
          } else {
            invalidTeams.push(t);
          }
        });
        if (invalidTeams.length > 0) {
          errors.push(`Team name must match configured Teams; unknown: ${invalidTeams.join(', ')}`);
        }
      }

      // Create Commission Automatically When Recruiter Selected In Placement(Yes/No)
      const autoCommissionParsed = parseYesNo(
        autoCommissionRaw,
        'Create Commission Automatically When Recruiter Selected In Placement(Yes/No)',
        false
      );
      if (autoCommissionParsed.error) errors.push(autoCommissionParsed.error);

      let userItem: SecurityUserItem | undefined;
      if (errors.length === 0) {
        const timestamp = formatActivityTimestamp();
        userItem = {
          id: `u-imp-${Date.now()}-${rowNumber}`,
          firstName,
          middleName,
          lastName,
          nickName,
          name: fullName,
          email,
          mobile: contactNumber,
          workingLocation,
          dob: dobParsed.isoDate,
          dateOfJoin: dojParsed.formatted,
          timezone: resolvedTimeZone || USER_TIMEZONES[0],
          ipRestrictions,
          employeeId,
          officeNumber,
          officeExtn: extnNumber,
          directNumber,
          businessUnits: resolvedBusinessUnits,
          defaultBusinessUnit: resolvedDefaultBu,
          buAdmin: resolvedBuAdmin,
          adminPrivilege: adminPrivParsed.value,
          createReferralEmployee: false,
          ticketingToolAccess: true,
          role: resolvedRole,
          azureEmailId: '',
          groups: resolvedGroups,
          team: resolvedTeams[0] || 'Unassigned',
          teams: resolvedTeams,
          reportingManager: resolvedReporting,
          autoCreateCommission: autoCommissionParsed.value,
          jobBoardEnabled: true,
          status: 'Active',
          lastLogin: 'Never logged in',
          avatarBg: AVATAR_COLORS[parsedRows.length % AVATAR_COLORS.length],
          activities: [
            {
              id: `ua-imp-${Date.now()}-${rowNumber}`,
              dateTime: timestamp,
              description: 'Profile has been created via Bulk Import\nby SuperAdmin.'
            }
          ]
        };
        validUsers.push(userItem);
      }

      parsedRows.push({
        rowNumber,
        fullName,
        email: email || '—',
        role: resolvedRole || '—',
        defaultBusinessUnit: resolvedDefaultBu || '—',
        businessUnits: resolvedBusinessUnits,
        status: errors.length === 0 ? 'valid' : 'error',
        errors,
        user: userItem
      });
    }

    return {
      fileName: file.name,
      sheetName: sampleSheetName,
      totalDataRows: parsedRows.length,
      skippedSampleRow,
      missingHeaders: [...missingHeaders],
      rows: parsedRows,
      validUsers,
      errorCount: parsedRows.filter((r) => r.status === 'error').length
    };
  } catch (err) {
    return {
      fileName: file.name,
      sheetName: '',
      totalDataRows: 0,
      skippedSampleRow: false,
      missingHeaders: [],
      rows: [],
      validUsers: [],
      errorCount: 0,
      fatalError:
        err instanceof Error
          ? `Unable to read workbook: ${err.message}`
          : 'Unable to parse the selected Excel/CSV file.'
    };
  }
}
