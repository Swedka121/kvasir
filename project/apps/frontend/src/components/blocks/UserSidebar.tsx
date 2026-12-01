'use client';
import * as Sidebar from '@org/ui/components/ui/sidebar';
import { UserPopover } from './UserPopover';
import { Plus } from 'lucide-react';
import { useTomsQuery } from '@/network/tomQueries';
import { Skeleton } from '@org/ui/components/ui/skeleton';
import { Icon } from '@org/ui/components/Icon';
import { useRouter } from 'next/navigation';

function List() {
  const router = useRouter();
  const tomes = useTomsQuery();
  if (tomes.isPending)
    return new Array(15).fill(0).map((el, i) => (
      <Sidebar.SidebarMenuItem key={i}>
        <Skeleton className="w-full h-full" />
      </Sidebar.SidebarMenuItem>
    ));
  else if (tomes.data && tomes.data.length > 0)
    return tomes.data.map((el) => (
      <Sidebar.SidebarMenuItem key={el.id}>
        <Sidebar.SidebarMenuButton
          onClick={() =>
            router.replace(`/app/tom?id=${encodeURIComponent(el.id)}`)
          }
        >
          <Icon name={el.icon} /> <p className="line-clamp-1">{el.name}</p>
        </Sidebar.SidebarMenuButton>
      </Sidebar.SidebarMenuItem>
    ));
  else return <>None</>;
}

export function UserSidebar() {
  const router = useRouter();
  return (
    <Sidebar.Sidebar>
      <Sidebar.SidebarContent>
        <Sidebar.SidebarGroup>
          <Sidebar.SidebarGroupLabel>Tomes</Sidebar.SidebarGroupLabel>
          <Sidebar.SidebarMenu>
            <Sidebar.SidebarMenuItem>
              <Sidebar.SidebarMenuButton
                onClick={() => {
                  router.replace('/app');
                }}
              >
                <Plus /> New Tome
              </Sidebar.SidebarMenuButton>
            </Sidebar.SidebarMenuItem>
            <List />
          </Sidebar.SidebarMenu>
        </Sidebar.SidebarGroup>
      </Sidebar.SidebarContent>
      <Sidebar.SidebarFooter>
        <UserPopover />
      </Sidebar.SidebarFooter>
    </Sidebar.Sidebar>
  );
}
