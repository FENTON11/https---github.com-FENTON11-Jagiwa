import { MdOutlineCancel } from "react-icons/md";
import { chatData } from "../../data/dummy";
import { useStateContext } from "../../context/ContextProvider";

interface NotificationProps {
  onClose: () => void;
}

const Notification = ({ onClose }: NotificationProps) => {
  const { currentColor } = useStateContext();

  return (
    <div className="nav-item absolute right-5 md:right-40 top-16 bg-white dark:bg-[#42464D] p-8 rounded-lg w-96">
      <div className="flex justify-between items-center">
        <div className="flex gap-3">
          <p className="font-semibold text-lg dark:text-gray-200">
            Notifications
          </p>
          <button
            type="button"
            className="text-white text-xs rounded p-1 px-2 bg-orange-theme"
          >
            5 New
          </button>
        </div>

        {/* Close button — plain button instead of Syncfusion Button */}
        <button
          type="button"
          onClick={onClose}
          className="flex items-center justify-center text-2xl rounded-full p-2 hover:bg-light-gray dark:hover:bg-[#5A5C66]"
          style={{ color: "rgb(153, 171, 180)" }}
          aria-label="Close notifications"
        >
          <MdOutlineCancel />
        </button>
      </div>

      <div className="mt-5">
        {chatData?.map((item, index) => (
          <div
            key={index}
            className="flex items-center leading-8 gap-5 border-b-1 border-color p-3"
          >
            <img
              className="rounded-full h-10 w-10"
              src={item.image.src}
              alt={item.message}
            />
            <div>
              <p className="font-semibold dark:text-gray-200">{item.message}</p>
              <p className="text-gray-500 text-sm dark:text-gray-400">
                {item.desc}
              </p>
            </div>
          </div>
        ))}

        <div className="mt-5">
          {/* "See all" button — plain button, no Syncfusion */}
          <button
            type="button"
            className="text-white w-full rounded-[10px] py-3 hover:brightness-95 transition"
            style={{ backgroundColor: currentColor }}
          >
            See all notifications
          </button>
        </div>
      </div>
    </div>
  );
};

export default Notification;
