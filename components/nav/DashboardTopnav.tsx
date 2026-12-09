'use client';
import React, { useEffect } from "react";
import { AiOutlineMenu } from "react-icons/ai";
import { RiNotification3Line } from "react-icons/ri";
import { MdKeyboardArrowDown } from "react-icons/md";
import { Settings2 } from "lucide-react";
import avatar from "../../data/avatar.jpg";
import Notification from "../notification/Notification";
import UserProfile from "../UserProfile/UserProfile";
import ThemeSettings from "../ThemeSettings/ThemeSettings";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useStateContext } from "../../context/ContextProvider";

const NavButton = ({
  title,
  customFunc,
  icon,
  color,
  dotColor,
}: {
  title: string;
  customFunc: () => void;
  icon: React.ReactNode;
  color: string;
  dotColor?: string;
}) => (
  <button
    type="button"
    title={title}
    onClick={customFunc}
    style={{ color }}
    className="relative text-xl rounded-full p-3 hover:bg-light-gray"
  >
    <span
      style={{ background: dotColor }}
      className="absolute inline-flex rounded-full h-2 w-2 right-2 top-2"
    />
    {icon}
  </button>
);

const Navbar = () => {
  const {
    currentColor,
    activeMenu,
    setActiveMenu,
    setThemeSettings,
    themeSettings,
    handleClick,
    isClicked,
    setScreenSize,
    screenSize,
  } = useStateContext();

  useEffect(() => {
    const handleResize = () => setScreenSize(window.innerWidth);

    window.addEventListener("resize", handleResize);

    handleResize();

    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (screenSize !== undefined && screenSize <= 900) {
      setActiveMenu(false);
    } else {
      setActiveMenu(true);
    }
  }, [screenSize]);

  return (
    <div className="flex justify-between p-2 md:mx-6 relative">
      <NavButton
        title="Menu"
        customFunc={() => setActiveMenu((prevActiveMenu) => !prevActiveMenu)}
        color="blue"
        icon={<AiOutlineMenu />}
      />
      <div className="flex">
        <NavButton
          title="Theme settings"
          customFunc={() => setThemeSettings(true)}
          color={currentColor}
          icon={<Settings2 />}
        />
        <NavButton
          title="Notification"
          dotColor="rgb(254,201,15)"
          customFunc={() => handleClick("notification")}
          color={currentColor}
          icon={<RiNotification3Line />}
        />
        <div
          title="Profile"
          className="flex items-center gap-2 cursor-pointer p-1 hover:bg-light-gray rounded-lg"
          onClick={() => handleClick("userProfile")}
        >
          <Avatar>
            <AvatarImage src={avatar.src} alt="user-profile" />
            <AvatarFallback>CN</AvatarFallback>
          </Avatar>
          <p>
            <span className="text-gray-400 text-14">Hi,</span>{" "}
            <span className="text-gray-400 font-bold ml-1 text-14">John</span>
          </p>
          <MdKeyboardArrowDown className="text-gray-400 text-14" />
        </div>
        {isClicked.notification && <Notification />}
        {isClicked.userProfile && <UserProfile />}
        {themeSettings && <ThemeSettings />}
      </div>
    </div>
  );
};
export default Navbar;
