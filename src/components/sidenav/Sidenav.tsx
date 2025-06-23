import { DropdownMenu } from '@/components/ui/dropdownMenu/DropdownMenu';
import { useAuth } from '@/lib/auth-context';
import { cn } from '@/lib/utils';
import { CircleHelp, CircleUser, Ellipsis } from 'lucide-react';
import { SidenavContent } from './components/SidenavContent';
import { SidenavCore } from './components/SidenavCore';
import { SidenavMenu } from './components/SidenavMenu';
import { SidenavMenuButton } from './components/SidenavMenuButton';
import { SidenavMenuItem } from './components/SidenavMenuItem';
import { SidenavSeparator } from './components/SidenavSeparator';
import { MainSection } from './sections/MainSection';
import { ManagementSection } from './sections/ManagementSection';
import { SidenavFooter } from './sections/SidenavFooter';

interface SideNavigationProps {
  isAuthEnabled?: boolean;
  username?: string;
}

export const Sidenav = ({
  isAuthEnabled = false,
  username = 'Admin'
}: SideNavigationProps) => {
  const { logout } = useAuth();
  return (
    <SidenavCore collapsible="icon">
      <SidenavContent>
        <MainSection />
        <ManagementSection />
      </SidenavContent>
      <SidenavFooter>
        <SidenavMenu>
          <SidenavMenuItem>
            <DropdownMenu
              dropdownItems={[
                {
                  name: 'Docs',
                  link: 'https://docs.k0rdent.io', // In order to set up a link to specified version: 'https://docs.k0rdent.io/1.0.0/',
                  type: 'external'
                },
                // {
                //   name: 'Feedback',
                //   link: '#',
                //   type: 'external'
                // },
                {
                  name: `K0rdent UI version: ${
                    process.env.NEXT_PUBLIC_VERSION
                      ? `v${process.env.NEXT_PUBLIC_VERSION}`
                      : 'dev'
                  }`,
                  link: '',
                  type: 'text'
                }
              ]}
              dropdownTriggerElement={
                <SidenavMenuButton
                  className={cn(
                    'cursor-pointer data-[state=closed]:bg-transparent data-[state=open]:bg-muted-foreground/30 data-[state=closed]:hover:bg-muted-foreground/30'
                  )}
                  size="sm"
                >
                  <CircleHelp /> Help
                  <Ellipsis className="ml-auto" />
                </SidenavMenuButton>
              }
            />
          </SidenavMenuItem>
        </SidenavMenu>
        {isAuthEnabled && (
          <>
            <SidenavSeparator />
            <SidenavMenu>
              <SidenavMenuItem>
                <DropdownMenu
                  dropdownItems={[
                    {
                      name: 'Sign out',
                      link: '/logout',
                      type: 'internal',
                      onClick: () => logout()
                    }
                  ]}
                  dropdownTriggerElement={
                    <SidenavMenuButton
                      className={cn(
                        'cursor-pointer data-[state=closed]:bg-transparent data-[state=open]:bg-muted-foreground/30 data-[state=closed]:hover:bg-muted-foreground/30'
                      )}
                      size="sm"
                    >
                      <CircleUser /> {username}
                      <Ellipsis className="ml-auto" />
                    </SidenavMenuButton>
                  }
                />
              </SidenavMenuItem>
            </SidenavMenu>
          </>
        )}
      </SidenavFooter>
    </SidenavCore>
  );
};
