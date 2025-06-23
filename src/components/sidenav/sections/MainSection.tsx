import {
  BoxesIcon,
  KeyRoundIcon,
  LayoutDashboardIcon,
  NetworkIcon
} from 'lucide-react';
import Link from 'next/link';
import { SidenavGroup } from '../components/SidenavGroup';
import { SidenavGroupContent } from '../components/SidenavGroupContent';
import { SidenavMenuButton } from '../components/SidenavMenuButton';

export const MainSection = () => {
  return (
    <SidenavGroup>
      <SidenavGroupContent>
        <SidenavMenuButton asChild>
          <Link href="/">
            <LayoutDashboardIcon />
            <span>Dashboard</span>
          </Link>
        </SidenavMenuButton>
        <SidenavMenuButton asChild>
          <Link href="/clusters">
            <NetworkIcon />
            <span>Clusters</span>
          </Link>
        </SidenavMenuButton>

        <SidenavMenuButton asChild>
          <Link href="/services">
            <BoxesIcon />
            <span>Services</span>
          </Link>
        </SidenavMenuButton>

        <SidenavMenuButton asChild>
          <Link href="/credentials">
            <KeyRoundIcon />
            <span>Credentials</span>
          </Link>
        </SidenavMenuButton>
      </SidenavGroupContent>
    </SidenavGroup>
  );
};
