// Client for the employee directory ("supabase seeder") API, used by the admin "User access" page.
// Only the fields the page needs leave this module: the directory also holds birth dates,
// ID numbers and addresses, which must not reach the browser.

export type EmploymentStatus = 'Active' | 'Resigned';

export type Person = {
  id: string;
  name: string;
  email: string;
  position: string | null;
  branch: string | null;
  status: string | null;
  resigned: boolean;
};

export type PeopleQuery = {
  page: number;
  pageSize: number;
  search?: string;
  searchBy: 'name' | 'email';
  status?: EmploymentStatus;
};

export type PeoplePage = { people: Person[]; page: number; pageCount: number; total: number };

export type SeederConfig = { url: string; apiKey: string };

/** The directory refuses larger pages. */
export const MAX_PAGE_SIZE = 50;
const TIMEOUT_MS = 15_000;

type RawPerson = {
  id?: string;
  firstName?: string | null;
  lastName?: string | null;
  email?: string | null;
  tJobPosition?: string | null;
  tBranch?: string | null;
  tOrganizationName?: string | null;
  tStatus?: string | null;
  isResignedSupabase?: boolean | null;
};

type RawPage = {
  data?: RawPerson[];
  meta?: { page?: number; pageCount?: number; itemCount?: number };
};

type Filter = { field: string; operator: '=' | 'LIKE'; value: string };

const toPerson = (raw: RawPerson): Person => ({
  id: String(raw.id ?? ''),
  name: [raw.firstName, raw.lastName].filter((part) => part && part.trim()).join(' ').trim(),
  email: (raw.email ?? '').trim().toLowerCase(),
  position: raw.tJobPosition ?? null,
  branch: raw.tBranch ?? raw.tOrganizationName ?? null,
  status: raw.tStatus ?? null,
  resigned: raw.tStatus === 'Resigned' || raw.isResignedSupabase === true,
});

export const createSeederClient = ({ url, apiKey }: SeederConfig) => {
  const isConfigured = (): boolean => Boolean(url && apiKey);

  // The API reads filters in bracket form (filters[0][field]=…); JSON strings are refused.
  const request = async (page: number, pageSize: number, filters: Filter[]): Promise<RawPage> => {
    const target = new URL(`${url}/api/v1/user`);
    target.searchParams.set('page', String(page));
    target.searchParams.set('take', String(pageSize));
    target.searchParams.set('paginated', 'true');
    target.searchParams.set('field', 'firstName');
    target.searchParams.set('order', 'asc');
    filters.forEach((filter, index) => {
      target.searchParams.set(`filters[${index}][field]`, filter.field);
      target.searchParams.set(`filters[${index}][operator]`, filter.operator);
      target.searchParams.set(`filters[${index}][value]`, filter.value);
    });

    const response = await fetch(target, {
      headers: { accept: 'application/json', 'x-api-key': apiKey },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) throw new Error(`Employee directory answered HTTP ${response.status}`);
    return (await response.json()) as RawPage;
  };

  return {
    isConfigured,

    /** One page of people. LIKE filters match case-insensitively anywhere in the value. */
    async listPeople(query: PeopleQuery): Promise<PeoplePage> {
      const filters: Filter[] = [];
      const search = query.search?.trim();
      if (search) filters.push({ field: query.searchBy === 'email' ? 'email' : 'firstName', operator: 'LIKE', value: search });
      if (query.status) filters.push({ field: 'tStatus', operator: '=', value: query.status });

      const pageSize = Math.min(Math.max(query.pageSize, 1), MAX_PAGE_SIZE);
      const body = await request(Math.max(query.page, 1), pageSize, filters);
      return {
        people: (body.data ?? []).map(toPerson),
        page: body.meta?.page ?? query.page,
        pageCount: body.meta?.pageCount ?? 0,
        total: body.meta?.itemCount ?? 0,
      };
    },

    /** The directory entry with exactly this email (case-insensitive), or null. */
    async findByEmail(email: string): Promise<Person | null> {
      const wanted = email.trim().toLowerCase();
      if (!wanted) return null;
      const body = await request(1, MAX_PAGE_SIZE, [{ field: 'email', operator: 'LIKE', value: wanted }]);
      return (body.data ?? []).map(toPerson).find((person) => person.email === wanted) ?? null;
    },
  };
};

export type SeederClient = ReturnType<typeof createSeederClient>;
