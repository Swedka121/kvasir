'use client';
import { PropsWithChildren, useEffect, useRef, useState } from 'react';
import { TooltipProvider } from '@org/ui/components/ui/tooltip';
import * as Sidebar from '@org/ui/components/ui/sidebar';
import { Button } from '@org/ui/components/ui/button';
import { SidebarClose } from 'lucide-react';
import { UserSidebar } from '@/components/blocks/UserSidebar';
import { JobProcessingProvider } from '@/components/providers/TomProcessingProvider';

export default function Layout({ children }: PropsWithChildren) {
  const [mobileLastState, setMobileLastState] = useState<boolean>(false);
  const [isOpen, setOpen] = useState<boolean>(false);
  const resizeWatcherElementRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!resizeWatcherElementRef.current) return;
    const observer = new ResizeObserver((callback) => {
      if (!callback[0]) return;
      if (callback[0].contentRect.width < 1280) {
        setOpen(mobileLastState);
      } else setOpen(true);
      return observer;
    });
    observer.observe(resizeWatcherElementRef.current);

    return () => {
      observer.disconnect();
    };
  }, [mobileLastState, resizeWatcherElementRef]);

  return (
    <JobProcessingProvider>
      <TooltipProvider>
        <Sidebar.SidebarProvider
          open={isOpen}
          onOpenChange={(open) => setOpen(open)}
        >
          <section
            className="w-full h-full flex flex-row gap-2"
            ref={resizeWatcherElementRef}
          >
            <UserSidebar />
            <main className="flex-1 h-full p-4 flex flex-col">
              <div className="w-screen h-8 xl:hidden flex justify-end gap-2 fixed top-0 left-0 p-4 z-10">
                <Button
                  className={'w-8 h-8 ml-auto'}
                  variant={'secondary'}
                  onClick={() => {
                    setMobileLastState(!isOpen);
                    setOpen(mobileLastState);
                  }}
                >
                  <SidebarClose />
                </Button>
              </div>
              {children}
            </main>
          </section>
        </Sidebar.SidebarProvider>
      </TooltipProvider>
    </JobProcessingProvider>
  );
}
