import { Button } from '@org/ui/components/ui/button';
import * as Popover from '@org/ui/components/ui/popover';
import * as Avatar from '@org/ui/components/ui/avatar';
import { authClient } from '@/lib/authClient';
import { Spinner } from '@org/ui/components/ui/spinner';
import { LogOut } from 'lucide-react';
import { useRouter } from 'next/navigation';

export function UserPopover() {
  const { isPending, data } = authClient.useSession();
  const router = useRouter();

  return (
    <Popover.Popover>
      <Popover.PopoverTrigger
        render={
          <Button
            variant={'secondary'}
            className={
              'py-2  h-max flex justify-start border-2 border-accent/50'
            }
          />
        }
      >
        {!isPending && data ? (
          <>
            <Avatar.Avatar className={'size-8'}>
              <Avatar.AvatarFallback>
                {data.user.name
                  .split(' ')
                  .slice(0, 1)
                  .map((el) => el.toUpperCase()[0])
                  .join('')}
              </Avatar.AvatarFallback>
              <Avatar.AvatarImage src={data.user.image!}></Avatar.AvatarImage>
            </Avatar.Avatar>
            <h3 className="text-xs font-medium">{data.user.name}</h3>
          </>
        ) : (
          <Spinner />
        )}
      </Popover.PopoverTrigger>
      <Popover.PopoverContent>
        <Popover.PopoverHeader>
          <Popover.PopoverTitle>User Contorol</Popover.PopoverTitle>
        </Popover.PopoverHeader>
        <Button
          variant={'destructive'}
          onClick={async () => {
            try {
              await authClient.signOut();
              router.push('/welcome');
            } catch {
              return;
            }
          }}
        >
          <LogOut /> Logout
        </Button>
      </Popover.PopoverContent>
    </Popover.Popover>
  );
}
