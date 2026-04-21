"use client";
import React, { useEffect, useRef, useState, useCallback, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useSidebar } from "../context/SidebarContext";
import {
  BalanceIcon,
  ChevronDownIcon,
  DatabaseIcon,
  GridIcon,
  HistoryIcon,
  HorizontaLDots,
  PurchaseOrderIcon,
  PurchaseRequestIcon,
  ReminderIcon
} from "../icons/index";
import { getCookie } from "cookies-next";
import { useQuery } from "@tanstack/react-query";
import ReminderService from "@/services/ReminderService";
import KanbanService from "@/services/KanbanService";

type NavItem = {
  name: string;
  icon: React.ReactNode;
  path?: string;
  count?: number;
  subItems?: {
    name: string;
    path: string;
    pro?: boolean;
    new?: boolean;
    count?: number;
    roles?: string[];
  }[];
  roles?: string[];
  requiresAuth?: boolean;
};

const othersItems: NavItem[] = [
  // {
  //   icon: <BoxCubeIcon />,
  //   name: "Master Data",
  //   subItems: [
  //     { name: "Users", path: "/users", pro: false }
  //   ],
  // }
];
// const role = typeof window !== "undefined" ? localStorage.getItem("role") : "guest";

const AppSidebar: React.FC = () => {
  const { isExpanded, isMobileOpen, isHovered, setIsHovered } = useSidebar();
  const pathname = usePathname();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const { data: remindersCount } = useQuery({
    queryKey: ["reminders-count"],
    queryFn: ReminderService.getCount,
    staleTime: 240000,
    gcTime: 360000,
    refetchInterval: 300000,
  });
  const { data: uncompletedKanbansCount } = useQuery({
    queryKey: ["uncompleted-kanbans-count"],
    queryFn: async () => {
      const response = await KanbanService.getUncompletedCount();
      return response.pagination.total;
    },
    staleTime: 240000,
    gcTime: 360000,
    refetchInterval: 300000,
  });

  useEffect(() => {
    const token = getCookie('token');
    setIsAuthenticated(!!token);
  }, []);

  // Ambil role dari cookie 'user' (diasumsikan string 'admin' atau 'ppic')
  const userRole = getCookie('role') || '';
  console.log(userRole);

  // Helper untuk cek apakah menu boleh diakses role ini
  const canAccess = (roles?: string[]) => {
    if (!roles) return true;
    if (!userRole) return false;
    return roles.includes(userRole as string);
  };

  const navItems: NavItem[] = useMemo(() => [
    {
      icon: <GridIcon />,
      name: "Dashboard",
      path: "/dashboard",
      requiresAuth: true,
      roles: ["admin", "ppic"]
    },
    {
      icon: <BalanceIcon />,
      name: "Balance",
      path: "/balance",
      requiresAuth: true,
      roles: ["admin"]
    },
    {
      icon: <PurchaseOrderIcon />,
      name: "Purchase Order",
      path: "/purchase-orders",
      requiresAuth: true,
      roles: ["admin"]
    },
    {
      icon: <PurchaseRequestIcon />,
      name: "Purchase Request",
      path: "/purchase-requests",
      requiresAuth: true,
      roles: ["admin"]
    },
    {
      icon: <HistoryIcon />,
      name: "Stock",
      subItems: [
        { name: "In", path: "/stock-ins", pro: false, roles: ["admin"] },
        { name: "Out", path: "/stock-outs", pro: false, roles: ["admin"] }
      ],
      requiresAuth: true,
      roles: ["admin"]
    },
    {
      icon: <DatabaseIcon />,
      name: "Work Orders",
      subItems: [
        { name: "Request", path: "/work-orders/create", pro: false, roles: ["ppic"] },
        { name: "Work Orders", path: "/work-orders", pro: false, roles: ["admin", "ppic"] },
      ],
      requiresAuth: true,
      roles: ["admin", "ppic"]
    },
    {
      icon: <DatabaseIcon />,
      name: "Master Data",
      subItems: [
        { name: "Operator", path: "/operators", pro: false, roles: ["admin"] },
        { name: "Area", path: "/areas", pro: false, roles: ["admin"] },
        { name: "Machine", path: "/machines", pro: false, roles: ["admin"] },
        { name: "Rack", path: "/racks", pro: false, roles: ["admin"] },
        { name: "Product", path: "/products", pro: false, roles: ["admin"] },
        {
          name: "Kanban",
          path: "/kanbans",
          pro: false,
          count: uncompletedKanbansCount,
          roles: ["admin"]
        },
        { name: "Makers", path: "/makers", pro: false, roles: ["admin"] },
        { name: "Suppliers", path: "/suppliers", pro: false, roles: ["admin"] },
      ],
      count: uncompletedKanbansCount,
      requiresAuth: true,
      roles: ["admin"]
    },
    {
      icon: <ReminderIcon />,
      name: "Reminder",
      path: "/reminder",
      count: remindersCount,
      requiresAuth: true,
      roles: ["admin"]
    },
    {
      icon: <DatabaseIcon />,
      name: "Config",
      subItems: [
        { name: "Lampp", path: "/config/lampp" },
        { name: "Webhook", path: "/config/webhook" },
      ],
      roles: ["admin"]
    },
  ], [uncompletedKanbansCount, remindersCount]);

  const renderMenuItems = (
    navItems: NavItem[],
    menuType: "main" | "others"
  ) => (
    <ul className="flex flex-col gap-4">
      {navItems?.map((nav, index) => {
        if (nav.requiresAuth && !isAuthenticated) {
          return null;
        }
        if (!canAccess(nav.roles)) {
          return null;
        }
        return (
          <li key={nav.name}>
            {nav.subItems ? (
              <button
                onClick={() => handleSubmenuToggle(index, menuType)}
                className={`menu-item group  ${openSubmenu?.type === menuType && openSubmenu?.index === index
                  ? "menu-item-active"
                  : "menu-item-inactive"
                  } cursor-pointer ${!isExpanded && !isHovered
                    ? "lg:justify-center"
                    : "lg:justify-start"
                  }`}
              >
                <span
                  className={` ${openSubmenu?.type === menuType && openSubmenu?.index === index
                    ? "menu-item-icon-active"
                    : "menu-item-icon-inactive"
                    }`}
                >
                  {nav.icon}
                </span>
                {(isExpanded || isHovered || isMobileOpen) && (
                  <>
                    <span className={`menu-item-text`}>{nav.name}</span>
                    {nav.count && nav.count > 0 && (
                      <div className="bg-red-500 px-2 relative rounded-sm h-5 flex items-center justify-center animate-blink">
                        <span className="menu-item-text text-[11px] text-white">
                          {nav.count}
                        </span>
                      </div>
                    )}
                  </>)}
                {(isExpanded || isHovered || isMobileOpen) && (
                  <ChevronDownIcon
                    className={`ml-auto w-5 h-5 transition-transform duration-200  ${openSubmenu?.type === menuType &&
                      openSubmenu?.index === index
                      ? "rotate-180 text-brand-500"
                      : ""
                      }`}
                  />
                )}
              </button>
            ) : (
              nav.path && (
                <Link
                  href={nav.path}
                  className={`menu-item group ${isActive(nav.path) ? "menu-item-active" : "menu-item-inactive"
                    }`}
                >
                  <span
                    className={`${isActive(nav.path)
                      ? "menu-item-icon-active"
                      : "menu-item-icon-inactive"
                      }`}
                  >
                    {nav.icon}
                  </span>
                  {(isExpanded || isHovered || isMobileOpen) && (
                    <>
                      <span className={`menu-item-text`}>{nav.name}</span>
                      {nav.count && nav.count > 0 && (
                        <div className="bg-red-500 px-2 relative rounded-sm h-5 flex items-center justify-center animate-blink">
                          <span className="menu-item-text text-[11px] text-white">
                            {nav.count}
                          </span>
                        </div>
                      )}

                    </>
                  )}
                </Link>
              )
            )}
            {nav.subItems && (isExpanded || isHovered || isMobileOpen) && (
              <div
                ref={(el) => {
                  subMenuRefs.current[`${menuType}-${index}`] = el;
                }}
                className="overflow-hidden transition-all duration-300"
                style={{
                  height:
                    openSubmenu?.type === menuType && openSubmenu?.index === index
                      ? `${subMenuHeight[`${menuType}-${index}`]}px`
                      : "0px",
                }}
              >
                <ul className="mt-2 space-y-1 ml-9">
                  {nav.subItems.filter(subItem => canAccess(subItem.roles)).map((subItem) => (
                    <li key={subItem.name}>
                      <Link
                        href={subItem.path}
                        className={`menu-dropdown-item ${isActive(subItem.path)
                          ? "menu-dropdown-item-active"
                          : "menu-dropdown-item-inactive"
                          }`}
                      >
                        {subItem.name}
                        <span className="flex items-center gap-1 ml-auto">
                          {subItem.count && subItem.count > 0 && (
                            <div className="bg-red-500 px-2 relative rounded-sm h-5 flex items-center justify-center animate-blink">
                              <span className="menu-item-text text-[11px] text-white">
                                {subItem.count}
                              </span>
                            </div>
                          )}
                          {subItem.new && (
                            <span
                              className={`ml-auto ${isActive(subItem.path)
                                ? "menu-dropdown-badge-active"
                                : "menu-dropdown-badge-inactive"
                                } menu-dropdown-badge `}
                            >
                              new
                            </span>
                          )}
                          {subItem.pro && (
                            <span
                              className={`ml-auto ${isActive(subItem.path)
                                ? "menu-dropdown-badge-active"
                                : "menu-dropdown-badge-inactive"
                                } menu-dropdown-badge `}
                            >
                              pro
                            </span>
                          )}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );

  const [openSubmenu, setOpenSubmenu] = useState<{
    type: "main" | "others";
    index: number;
  } | null>(null);
  const [subMenuHeight, setSubMenuHeight] = useState<Record<string, number>>(
    {}
  );
  const subMenuRefs = useRef<Record<string, HTMLDivElement | null>>({});

  // const isActive = (path: string) => path === pathname;
  const isActive = useCallback((path: string) => path === pathname, [pathname]);

  useEffect(() => {
    // Check if the current path matches any submenu item
    let submenuMatched = false;
    ["main", "others"].forEach((menuType) => {
      const items = menuType === "main" ? navItems : othersItems;
      items.forEach((nav, index) => {
        if (nav.subItems) {
          nav.subItems.forEach((subItem) => {
            if (isActive(subItem.path)) {
              setOpenSubmenu({
                type: menuType as "main" | "others",
                index,
              });
              submenuMatched = true;
            }
          });
        }
      });
    });

    // If no submenu item matches, close the open submenu
    if (!submenuMatched) {
      setOpenSubmenu(null);
    }
  }, [pathname, isActive, navItems]);

  useEffect(() => {
    // Set the height of the submenu items when the submenu is opened
    if (openSubmenu !== null) {
      const key = `${openSubmenu.type}-${openSubmenu.index}`;
      if (subMenuRefs.current[key]) {
        setSubMenuHeight((prevHeights) => ({
          ...prevHeights,
          [key]: subMenuRefs.current[key]?.scrollHeight || 0,
        }));
      }
    }
  }, [openSubmenu]);

  const handleSubmenuToggle = (index: number, menuType: "main" | "others") => {
    setOpenSubmenu((prevOpenSubmenu) => {
      if (
        prevOpenSubmenu &&
        prevOpenSubmenu.type === menuType &&
        prevOpenSubmenu.index === index
      ) {
        return null;
      }
      return { type: menuType, index };
    });
  };

  return (
    <aside
      className={`fixed mt-16 flex flex-col lg:mt-0 top-0 px-5 left-0 dark:bg-gray-900 dark:border-gray-800 text-gray-900 h-screen transition-all duration-300 ease-in-out z-50 border-r border-gray-200 bg-white 
        ${isExpanded || isMobileOpen
          ? "w-[290px]"
          : isHovered
            ? "w-[290px]"
            : "w-[90px]"
        }
        ${isMobileOpen ? "translate-x-0" : "-translate-x-full"}
        lg:translate-x-0`}
      onMouseEnter={() => !isExpanded && setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div
        className={`py-8 flex ${!isExpanded && !isHovered ? "lg:justify-center" : "justify-center"
          }`}
      >
        <Link href="/dashboard">
          {isExpanded || isHovered || isMobileOpen ? (
            <div className="flex flex-col align-center items-center" >
              <Image
                className="dark:hidden"
                src="/images/logo-toho-real.png"
                alt="Logo"
                width={150}
                height={40}
              />
              <Image
                className="hidden dark:block"
                src="/images/logo-toho-real.png"
                alt="Logo"
                width={150}
                height={40}
              />
              <h2 className="text-gray-700 uppercase text-center mt-3 font-semibold text-sm ml-2">
                Warehouse Management System
              </h2>
            </div>
          ) : (
            <Image
              src="/images/logo-toho-real.png"
              alt="Logo"
              width={32}
              height={32}
            />
          )}
        </Link>
      </div>
      <div className="flex flex-col overflow-y-auto duration-300 ease-linear no-scrollbar ">
        <nav className="mb-6">
          <div className="flex flex-col gap-4">
            <div>
              <h2
                className={`mb-4 text-xs uppercase flex leading-[20px] text-gray-400 ${!isExpanded && !isHovered
                  ? "lg:justify-center"
                  : "justify-start"
                  }`}
              >
                {isExpanded || isHovered || isMobileOpen ? (
                  ""
                ) : (
                  <HorizontaLDots />
                )}
              </h2>
              {renderMenuItems(navItems, "main")}
            </div>

            {/* <div className="">
              <h2
                className={`mb-4 text-xs uppercase flex leading-[20px] text-gray-400 ${!isExpanded && !isHovered
                  ? "lg:justify-center"
                  : "justify-start"
                  }`}
              >
                {isExpanded || isHovered || isMobileOpen ? (
                  "Others"
                ) : (
                  <HorizontaLDots />
                )}
              </h2>
              {renderMenuItems(othersItems, "others")}
            </div> */}
          </div>
        </nav>
        {/* {isExpanded || isHovered || isMobileOpen ? <SidebarWidget /> : null} */}
      </div>
    </aside>
  );
};

export default AppSidebar;
