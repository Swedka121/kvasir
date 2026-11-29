import * as Sidebar from '@org/ui/components/ui/sidebar';
import { UserPopover } from './UserPopover';

export function UserSidebar() {
  return (
    <Sidebar.Sidebar>
      <Sidebar.SidebarContent>Content</Sidebar.SidebarContent>
      <Sidebar.SidebarFooter>
        <UserPopover />
      </Sidebar.SidebarFooter>
    </Sidebar.Sidebar>
  );
}
