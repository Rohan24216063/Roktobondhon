import { Navigate, Route, Routes, useParams } from 'react-router-dom'
import { ChooserPage } from './PreviewShell'
import { RoleSavedPage, SavedPage } from './savedPages'
import { PublicPreviewLayout } from './public/PublicLayout'
import { NewsfeedPage } from './public/NewsfeedPage'
import { BloodRequestPage } from './public/BloodRequestPage'
import { DonorPage } from './public/DonorPage'
import { DonorRegistrationPage } from './public/DonorRegistrationPage'
import { DonorLeaderboardPage } from './public/DonorLeaderboardPage'
import { DonationHistoryPage } from './public/DonationHistoryPage'
import { HospitalsDirectoryPage } from './public/HospitalsDirectoryPage'
import { BloodDonationPage } from './public/BloodDonationPage'
import { FriendsPage } from './public/FriendsPage'
import { MessengerPage } from './public/MessengerPage'
import { EditProfilePage, ProfilePage } from './public/ProfilePage'
import { CampaignsPage, NotDesignedPage, NotificationsPage, OrgProfilePage, SearchPage } from './public/OtherPages'
import { RoleLayout, RoleNotDesignedPage } from './roles/RoleLayout'
import { RoleMessengerPage, RoleNotificationsPage, RolePageView, RolePersonView, RoleSearchPage } from './roles/RoleCommonPages'
import { HospitalFollowersPage, HospitalNewsfeed, HospitalPage, HospitalRequestsPage } from './roles/HospitalPages'
import { HospitalWorkspacePage } from './roles/HospitalWorkspacePage'
import { OrgCampsPage, OrgFollowersPage, OrgGroupsPage, OrgMembersPage, OrgNewsfeed, OrgPage } from './roles/OrganizationPages'
import { OrganizationWorkspacePage } from './roles/OrganizationWorkspacePage'
import { AdminAccountsPage, AdminAuditPage, AdminNewsfeed, AdminOfficialPage, AdminReportsPage, AdminVerificationPage } from './roles/AdminPages'
import { AdminDashboardPage } from './roles/AdminDashboardPage'

function PageRoute() {
  const { pageId } = useParams()
  return <OrgProfilePage pageId={pageId ?? ''} />
}

/** Pre-login Social Media preview routes — no AuthGuard, no backend. */
export function SocialPreviewRoutes() {
  return (
    <Routes>
      <Route index element={<ChooserPage />} />
      <Route path="public" element={<PublicPreviewLayout />}>
        <Route index element={<NewsfeedPage />} />
        <Route path="friends" element={<FriendsPage />} />
        <Route path="dashboard" element={<DonorPage />} />
        <Route path="leaderboard" element={<DonorLeaderboardPage />} />
        <Route path="blood-request" element={<BloodRequestPage />} />
        <Route path="blood-donation" element={<BloodDonationPage />} />
        <Route path="donor" element={<DonorPage />} />
        <Route path="donor-registration" element={<DonorRegistrationPage />} />
        <Route path="donation-history" element={<DonationHistoryPage />} />
        <Route path="hospitals" element={<HospitalsDirectoryPage />} />
        <Route path="messenger" element={<MessengerPage />} />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="profile/edit" element={<EditProfilePage />} />
        <Route path="profile/:userId" element={<ProfilePage />} />
        <Route path="pages/:pageId" element={<PageRoute />} />
        <Route path="search" element={<SearchPage />} />
        <Route path="campaigns" element={<CampaignsPage />} />
        <Route path="saved" element={<SavedPage />} />
        <Route path="*" element={<Navigate to="/social-preview/public" replace />} />
      </Route>

      <Route path="hospital" element={<RoleLayout role="hospital" />}>
        <Route index element={<HospitalNewsfeed />} />
        <Route path="page" element={<HospitalPage />} />
        <Route path="followers" element={<HospitalFollowersPage />} />
        <Route path="blood-request" element={<HospitalRequestsPage />} />
        <Route path="dashboard" element={<HospitalWorkspacePage initialTab="dashboard" />} />
        <Route path="ops-requests" element={<HospitalWorkspacePage initialTab="requests" />} />
        <Route path="donors" element={<HospitalWorkspacePage initialTab="donors" />} />
        <Route path="inventory" element={<HospitalWorkspacePage initialTab="inventory" />} />
        <Route path="fridge" element={<HospitalWorkspacePage initialTab="fridge" />} />
        <Route path="confirmation" element={<HospitalWorkspacePage initialTab="confirmation" />} />
        <Route path="transfer" element={<HospitalWorkspacePage initialTab="transfer" />} />
        <Route path="profile" element={<HospitalWorkspacePage initialTab="profile" />} />
        <Route path="staff" element={<HospitalWorkspacePage initialTab="staff" />} />
        <Route path="leaderboard" element={<RoleNotDesignedPage title="Donation Leaderboard" />} />
        <Route path="messenger" element={<RoleMessengerPage />} />
        <Route path="notifications" element={<RoleNotificationsPage />} />
        <Route path="saved" element={<RoleSavedPage />} />
        <Route path="search" element={<RoleSearchPage />} />
        <Route path="pages/:pageId" element={<RolePageView />} />
        <Route path="people/:personId" element={<RolePersonView />} />
        <Route path="*" element={<Navigate to="/social-preview/hospital" replace />} />
      </Route>

      <Route path="organization" element={<RoleLayout role="organization" />}>
        <Route index element={<OrgNewsfeed />} />
        <Route path="page" element={<OrgPage />} />
        <Route path="members" element={<OrgMembersPage />} />
        <Route path="followers" element={<OrgFollowersPage />} />
        <Route path="camps" element={<OrgCampsPage />} />
        <Route path="groups" element={<OrgGroupsPage />} />
        <Route path="dashboard" element={<OrganizationWorkspacePage initialTab="dashboard" />} />
        <Route path="ops-requests" element={<OrganizationWorkspacePage initialTab="requests" />} />
        <Route path="ops-members" element={<OrganizationWorkspacePage initialTab="members" />} />
        <Route path="ops-camps" element={<OrganizationWorkspacePage initialTab="camps" />} />
        <Route path="ops-groups" element={<OrganizationWorkspacePage initialTab="groups" />} />
        <Route path="notify" element={<OrganizationWorkspacePage initialTab="notify" />} />
        <Route path="profile" element={<OrganizationWorkspacePage initialTab="profile" />} />
        <Route path="donations" element={<OrganizationWorkspacePage initialTab="donations" />} />
        <Route path="leaderboard" element={<RoleNotDesignedPage title="Donation Leaderboard" />} />
        <Route path="blood-request" element={<OrganizationWorkspacePage initialTab="requests" />} />
        <Route path="messenger" element={<RoleMessengerPage />} />
        <Route path="notifications" element={<RoleNotificationsPage />} />
        <Route path="saved" element={<RoleSavedPage />} />
        <Route path="search" element={<RoleSearchPage />} />
        <Route path="pages/:pageId" element={<RolePageView />} />
        <Route path="people/:personId" element={<RolePersonView />} />
        <Route path="*" element={<Navigate to="/social-preview/organization" replace />} />
      </Route>

      <Route path="admin" element={<RoleLayout role="admin" />}>
        <Route index element={<AdminNewsfeed />} />
        <Route path="reports" element={<AdminReportsPage />} />
        <Route path="verification" element={<AdminVerificationPage />} />
        <Route path="accounts" element={<AdminAccountsPage />} />
        <Route path="official" element={<AdminOfficialPage />} />
        <Route path="audit" element={<AdminAuditPage />} />
        <Route path="dashboard" element={<AdminDashboardPage />} />
        <Route path="messenger" element={<RoleMessengerPage />} />
        <Route path="notifications" element={<RoleNotificationsPage />} />
        <Route path="saved" element={<RoleSavedPage />} />
        <Route path="search" element={<RoleSearchPage />} />
        <Route path="pages/:pageId" element={<RolePageView />} />
        <Route path="people/:personId" element={<RolePersonView />} />
        <Route path="*" element={<Navigate to="/social-preview/admin" replace />} />
      </Route>

      <Route path="*" element={<Navigate to="/social-preview" replace />} />
    </Routes>
  )
}
