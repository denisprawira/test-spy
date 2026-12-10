import * as React from 'react';
import {
  Badge,
  Box,
  Button,
  Dialog,
  EmptyStateLayout,
  Field,
  Flex,
  Loader,
  Searchbar,
  SingleSelect,
  SingleSelectOption,
  Table,
  Tbody,
  Td,
  Th,
  Thead,
  Tr,
  Typography,
} from '@strapi/design-system';
import { Layouts, Page, isFetchError, useAuth, useDebounce, useFetchClient, useNotification, useRBAC } from '@strapi/strapi/admin';
import type { Access, RoleSummary } from '../../user-access/access';
import type { Person } from '../../user-access/seeder';

// "User access": people from the employee directory, who of them can sign in to the admin panel
// (through /api/supabase-login) and with which role, and which roles can work with the content.
// Server side: src/user-access/routes.ts.

type PersonRow = Person & { access: Access | null };
type PeopleResponse = { data: PersonRow[]; meta: { page: number; pageCount: number; total: number } };
type StatusFilter = 'Active' | 'Resigned' | 'all';
type DialogState =
  | { kind: 'grant'; person: PersonRow }
  | { kind: 'revoke'; person: PersonRow }
  | { kind: 'content'; role: RoleSummary }
  | null;

const API = '/admin/user-access';
const PAGE_SIZE = 20;
const LOGIN_PATH = '/api/supabase-login';

// Module-level so useRBAC gets the same arrays on every render.
const USER_PERMISSIONS = [{ action: 'admin::users.create' }, { action: 'admin::users.update' }];
const ROLE_PERMISSIONS = [{ action: 'admin::roles.read' }, { action: 'admin::roles.update' }];

const errorMessage = (error: unknown, fallback: string): string =>
  (isFetchError(error) && error.response?.data?.error?.message) || fallback;

const displayName = (person: PersonRow): string => person.name || person.email;

const hasAllContent = (role: RoleSummary): boolean =>
  role.isSuperAdmin || role.contentTypesWithAccess >= role.contentTypesTotal;

const contentSummary = (role: RoleSummary): string =>
  role.isSuperAdmin ? 'Everything' : `${role.contentTypesWithAccess} of ${role.contentTypesTotal} content types`;

const loginUrl = (): string => {
  const backend = (window as unknown as { strapi?: { backendURL?: string } }).strapi?.backendURL;
  return new URL(LOGIN_PATH, backend || window.location.origin).toString();
};

const AccessCell = ({ access }: { access: Access | null }) => {
  if (!access) return <Typography textColor="neutral600">No access</Typography>;
  if (!access.active) return <Badge variant="danger">Revoked</Badge>;
  return <Badge variant="success">{access.roles.map((role) => role.name).join(', ') || 'No role'}</Badge>;
};

const UserAccessPage = () => {
  const { get, post } = useFetchClient();
  const { toggleNotification } = useNotification();
  const myEmail = useAuth('UserAccessPage', (auth) => auth.user?.email?.toLowerCase());
  const userRights = useRBAC(USER_PERMISSIONS);
  const roleRights = useRBAC(ROLE_PERMISSIONS);
  const canReadRoles = Boolean(roleRights.allowedActions.canRead);
  const canUpdateRoles = Boolean(roleRights.allowedActions.canUpdate);
  const canRevoke = Boolean(userRights.allowedActions.canUpdate);
  // Granting can create an admin account, and needs the role list to choose from.
  const canGrant = canRevoke && Boolean(userRights.allowedActions.canCreate) && canReadRoles;

  const [search, setSearch] = React.useState('');
  const debouncedSearch = useDebounce(search.trim(), 400);
  const [status, setStatus] = React.useState<StatusFilter>('Active');
  const [page, setPage] = React.useState(1);
  const [people, setPeople] = React.useState<PeopleResponse | null>(null);
  const [peopleError, setPeopleError] = React.useState<string | null>(null);
  const [loadingPeople, setLoadingPeople] = React.useState(true);
  const [peopleVersion, setPeopleVersion] = React.useState(0);

  const [roles, setRoles] = React.useState<RoleSummary[]>([]);
  const [rolesError, setRolesError] = React.useState<string | null>(null);
  const [rolesVersion, setRolesVersion] = React.useState(0);

  const [dialog, setDialog] = React.useState<DialogState>(null);
  const [chosenRoleId, setChosenRoleId] = React.useState<string>('');
  const [busy, setBusy] = React.useState(false);

  React.useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({ page: String(page), pageSize: String(PAGE_SIZE), status });
    if (debouncedSearch) {
      params.set('search', debouncedSearch);
      params.set('searchBy', debouncedSearch.includes('@') ? 'email' : 'name');
    }
    setLoadingPeople(true);
    // A string is sent as is: the fetch client would not encode an object's values.
    get<PeopleResponse>(`${API}/people`, { params: params.toString(), signal: controller.signal })
      .then(({ data }) => {
        setPeople(data);
        setPeopleError(null);
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) setPeopleError(errorMessage(error, 'Could not load people.'));
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadingPeople(false);
      });
    return () => controller.abort();
  }, [get, page, status, debouncedSearch, peopleVersion]);

  React.useEffect(() => {
    if (!canReadRoles) return;
    const controller = new AbortController();
    get<{ data: RoleSummary[] }>(`${API}/roles`, { signal: controller.signal })
      .then(({ data }) => {
        // Super Admin last, so it is not the first choice in the role list.
        setRoles([...data.data].sort((a, b) => Number(a.isSuperAdmin) - Number(b.isSuperAdmin)));
        setRolesError(null);
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) setRolesError(errorMessage(error, 'Could not load roles.'));
      });
    return () => controller.abort();
  }, [get, canReadRoles, rolesVersion]);

  const closeDialog = () => {
    if (!busy) setDialog(null);
  };

  const openGrant = (person: PersonRow) => {
    const current = person.access?.active ? person.access.roles[0]?.id : undefined;
    setChosenRoleId(current ? String(current) : '');
    setDialog({ kind: 'grant', person });
  };

  const reloadPeople = () => setPeopleVersion((version) => version + 1);
  const reloadRoles = () => setRolesVersion((version) => version + 1);

  // Runs a dialog's action: shows the result, closes the dialog on success and reloads what changed.
  const run = async (request: () => Promise<unknown>, success: string, failure: string, reload: () => void) => {
    setBusy(true);
    try {
      await request();
      toggleNotification({ type: 'success', message: success });
      setDialog(null);
      reload();
    } catch (error) {
      toggleNotification({ type: 'danger', message: errorMessage(error, failure) });
    } finally {
      setBusy(false);
    }
  };

  const confirm = () => {
    if (!dialog) return;
    if (dialog.kind === 'grant') {
      if (!chosenRoleId) return;
      const { person } = dialog;
      return run(
        () => post(`${API}/grant`, { email: person.email, roleId: Number(chosenRoleId) }),
        `${displayName(person)} can now sign in to the admin panel.`,
        'Could not grant access.',
        reloadPeople,
      );
    }
    if (dialog.kind === 'revoke') {
      const { person } = dialog;
      return run(
        () => post(`${API}/revoke`, { email: person.email }),
        `${displayName(person)} can no longer sign in to the admin panel.`,
        'Could not revoke access.',
        reloadPeople,
      );
    }
    const { role } = dialog;
    return run(
      () => post(`${API}/roles/${role.id}/content-access`),
      `${role.name} can now work with all content types.`,
      'Could not change the role.',
      reloadRoles,
    );
  };

  const chosenRole = roles.find((role) => String(role.id) === chosenRoleId);
  const pageCount = Math.max(people?.meta.pageCount ?? 1, 1);

  const renderActions = (person: PersonRow) => {
    if (myEmail && person.email === myEmail) return <Typography textColor="neutral600">You</Typography>;
    const active = person.access?.active === true;
    return (
      <Flex gap={2} justifyContent="flex-end">
        {canGrant && !person.resigned && (
          <Button size="S" variant={active ? 'tertiary' : 'secondary'} onClick={() => openGrant(person)}>
            {active ? 'Change role' : 'Grant access'}
          </Button>
        )}
        {canRevoke && active && (
          <Button size="S" variant="danger-light" onClick={() => setDialog({ kind: 'revoke', person })}>
            Revoke
          </Button>
        )}
      </Flex>
    );
  };

  const renderPeople = () => {
    if (peopleError) {
      return (
        <EmptyStateLayout
          content={peopleError}
          action={
            <Button variant="secondary" onClick={reloadPeople}>
              Try again
            </Button>
          }
        />
      );
    }
    if (!people) {
      return (
        <Flex justifyContent="center" padding={8}>
          <Loader>Loading people…</Loader>
        </Flex>
      );
    }
    if (people.data.length === 0) {
      return <EmptyStateLayout content={debouncedSearch ? 'No one matches this search.' : 'No people found.'} />;
    }
    return (
      <Table
        colCount={7}
        rowCount={people.data.length + 1}
        footer={
          <Flex justifyContent="space-between" alignItems="center" padding={4}>
            <Typography textColor="neutral600">
              {people.meta.total} {people.meta.total === 1 ? 'person' : 'people'} · page {people.meta.page} of {pageCount}
            </Typography>
            <Flex gap={2}>
              <Button variant="tertiary" size="S" disabled={page <= 1 || loadingPeople} onClick={() => setPage(page - 1)}>
                Previous
              </Button>
              <Button variant="tertiary" size="S" disabled={page >= pageCount || loadingPeople} onClick={() => setPage(page + 1)}>
                Next
              </Button>
            </Flex>
          </Flex>
        }
      >
        <Thead>
          <Tr>
            <Th><Typography variant="sigma">Name</Typography></Th>
            <Th><Typography variant="sigma">Email</Typography></Th>
            <Th><Typography variant="sigma">Position</Typography></Th>
            <Th><Typography variant="sigma">Branch</Typography></Th>
            <Th><Typography variant="sigma">Employment</Typography></Th>
            <Th><Typography variant="sigma">Admin access</Typography></Th>
            <Th><Typography variant="sigma" textAlign="right">Actions</Typography></Th>
          </Tr>
        </Thead>
        <Tbody>
          {people.data.map((person) => (
            <Tr key={person.id}>
              <Td><Typography fontWeight="semiBold">{person.name || '—'}</Typography></Td>
              <Td><Typography>{person.email}</Typography></Td>
              <Td><Typography>{person.position ?? '—'}</Typography></Td>
              <Td><Typography>{person.branch ?? '—'}</Typography></Td>
              <Td>
                <Typography textColor={person.resigned ? 'danger600' : 'neutral800'}>
                  {person.resigned ? 'Resigned' : person.status ?? '—'}
                </Typography>
              </Td>
              <Td><AccessCell access={person.access} /></Td>
              <Td>{renderActions(person)}</Td>
            </Tr>
          ))}
        </Tbody>
      </Table>
    );
  };

  const renderRoles = () => {
    if (!canReadRoles) return null;
    return (
      <Flex direction="column" alignItems="stretch" gap={3}>
        <Box>
          <Typography variant="delta" tag="h2">
            Content access by role
          </Typography>
          <Typography tag="p" textColor="neutral600">
            A role decides which content its people see and edit. Roles start with no content, so give them access
            here, then narrow it in Settings → Administration Panel → Roles if needed.
          </Typography>
        </Box>
        {rolesError ? (
          <Typography textColor="danger600">{rolesError}</Typography>
        ) : (
          <Table colCount={3} rowCount={roles.length + 1}>
            <Thead>
              <Tr>
                <Th><Typography variant="sigma">Role</Typography></Th>
                <Th><Typography variant="sigma">Content access</Typography></Th>
                <Th><Typography variant="sigma" textAlign="right">Actions</Typography></Th>
              </Tr>
            </Thead>
            <Tbody>
              {roles.map((role) => (
                <Tr key={role.id}>
                  <Td><Typography fontWeight="semiBold">{role.name}</Typography></Td>
                  <Td>
                    <Badge variant={hasAllContent(role) ? 'success' : role.contentTypesWithAccess === 0 ? 'danger' : 'warning'}>
                      {contentSummary(role)}
                    </Badge>
                  </Td>
                  <Td>
                    <Flex justifyContent="flex-end">
                      {!hasAllContent(role) && canUpdateRoles && (
                        <Button size="S" variant="secondary" onClick={() => setDialog({ kind: 'content', role })}>
                          Give access to all content
                        </Button>
                      )}
                    </Flex>
                  </Td>
                </Tr>
              ))}
            </Tbody>
          </Table>
        )}
      </Flex>
    );
  };

  const renderDialog = () => {
    if (!dialog) return null;
    if (dialog.kind === 'grant') {
      const { person } = dialog;
      const changing = person.access?.active === true;
      return (
        <>
          <Dialog.Header>{changing ? 'Change role' : 'Grant admin access'}</Dialog.Header>
          <Dialog.Body>
            <Flex direction="column" alignItems="stretch" gap={4} width="100%">
              <Typography>
                {changing
                  ? `Choose the new role for ${displayName(person)}.`
                  : `${displayName(person)} (${person.email}) will be able to sign in to the admin panel as a member, with their company email and password.`}
              </Typography>
              <Field.Root name="role" required>
                <Field.Label>Role</Field.Label>
                <SingleSelect
                  placeholder="Choose a role"
                  value={chosenRoleId}
                  onChange={(value) => setChosenRoleId(String(value))}
                >
                  {roles.map((role) => (
                    <SingleSelectOption key={role.id} value={String(role.id)}>
                      {`${role.name} · ${contentSummary(role)}`}
                    </SingleSelectOption>
                  ))}
                </SingleSelect>
              </Field.Root>
              {chosenRole && !chosenRole.isSuperAdmin && chosenRole.contentTypesWithAccess === 0 && (
                <Typography textColor="warning600">
                  {chosenRole.name} has no content yet, so {displayName(person)} would see an empty admin panel. Use
                  "Give access to all content" under Content access by role.
                </Typography>
              )}
              {chosenRole?.isSuperAdmin && (
                <Typography textColor="danger600">
                  Super Admin can change every setting, user and role, including yours.
                </Typography>
              )}
            </Flex>
          </Dialog.Body>
          <Dialog.Footer>
            <Dialog.Cancel>
              <Button variant="tertiary" disabled={busy}>
                Cancel
              </Button>
            </Dialog.Cancel>
            <Button onClick={confirm} loading={busy} disabled={!chosenRoleId}>
              {changing ? 'Save role' : 'Grant access'}
            </Button>
          </Dialog.Footer>
        </>
      );
    }
    if (dialog.kind === 'revoke') {
      const { person } = dialog;
      return (
        <>
          <Dialog.Header>Revoke admin access</Dialog.Header>
          <Dialog.Body>
            <Typography>
              {displayName(person)} will be signed out now and cannot sign in again until access is granted again. Their
              account and the content they edited are kept.
            </Typography>
          </Dialog.Body>
          <Dialog.Footer>
            <Dialog.Cancel>
              <Button variant="tertiary" disabled={busy}>
                Cancel
              </Button>
            </Dialog.Cancel>
            <Button variant="danger" onClick={confirm} loading={busy}>
              Revoke access
            </Button>
          </Dialog.Footer>
        </>
      );
    }
    const { role } = dialog;
    return (
      <>
        <Dialog.Header>Give {role.name} access to all content</Dialog.Header>
        <Dialog.Body>
          <Typography>
            Everyone with the {role.name} role will be able to create, edit, publish and delete entries of all{' '}
            {role.contentTypesTotal} content types. Permissions the role already has are kept.
          </Typography>
        </Dialog.Body>
        <Dialog.Footer>
          <Dialog.Cancel>
            <Button variant="tertiary" disabled={busy}>
              Cancel
            </Button>
          </Dialog.Cancel>
          <Button onClick={confirm} loading={busy}>
            Give access
          </Button>
        </Dialog.Footer>
      </>
    );
  };

  return (
    <Page.Main>
      <Page.Title>User access</Page.Title>
      <Layouts.Header
        title="User access"
        subtitle={`People from the employee directory. Those with access sign in as members at ${loginUrl()}, with their company email and password.`}
      />
      <Layouts.Content>
        <Flex direction="column" alignItems="stretch" gap={8}>
          <Flex direction="column" alignItems="stretch" gap={4}>
            <Flex gap={4} alignItems="flex-end">
              <Box flex="1">
                <Searchbar
                  name="search"
                  value={search}
                  placeholder="Search by first name or email"
                  clearLabel="Clear search"
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setPage(1);
                  }}
                  onClear={() => {
                    setSearch('');
                    setPage(1);
                  }}
                >
                  Search people
                </Searchbar>
              </Box>
              <Box width="200px">
                <SingleSelect
                  aria-label="Employment status"
                  value={status}
                  onChange={(value) => {
                    setStatus(value as StatusFilter);
                    setPage(1);
                  }}
                >
                  <SingleSelectOption value="Active">Active employees</SingleSelectOption>
                  <SingleSelectOption value="Resigned">Resigned</SingleSelectOption>
                  <SingleSelectOption value="all">Everyone</SingleSelectOption>
                </SingleSelect>
              </Box>
            </Flex>
            {renderPeople()}
          </Flex>
          {renderRoles()}
        </Flex>
      </Layouts.Content>
      <Dialog.Root open={dialog !== null} onOpenChange={(open) => (open ? undefined : closeDialog())}>
        <Dialog.Content>{renderDialog()}</Dialog.Content>
      </Dialog.Root>
    </Page.Main>
  );
};

export default UserAccessPage;
