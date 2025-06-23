import { BoxIcon, FileBoxIcon, FileTextIcon } from 'lucide-react';
import Link from 'next/link';
import { SidenavGroup } from '../components/SidenavGroup';
import { SidenavGroupContent } from '../components/SidenavGroupContent';
import { SidenavGroupLabel } from '../components/SidenavGroupLabel';
import { SidenavMenuButton } from '../components/SidenavMenuButton';

// TODO: change link paths when these pages are created
export const ManagementSection = () => {
  return (
    <SidenavGroup>
      <SidenavGroupLabel>management</SidenavGroupLabel>
      <SidenavGroupContent>
        <SidenavMenuButton asChild>
          <Link href="/addons">
            <BoxIcon />
            <span>Addons</span>
          </Link>
        </SidenavMenuButton>
        <SidenavMenuButton asChild>
          <Link href="/clustertemplates">
            <FileTextIcon />
            <span>Cluster templates</span>
          </Link>
        </SidenavMenuButton>
        <SidenavMenuButton asChild>
          <Link href="/servicetemplates">
            <FileBoxIcon />
            <span>Service templates</span>
          </Link>
        </SidenavMenuButton>
      </SidenavGroupContent>
    </SidenavGroup>
  );
};
