import CalendarView from "@/components/modules/dashboard/Calendar/CalendarView";

const CalendarPage = () => {
  return (
    <div className="h-full overflow-auto p-4 md:p-6 bg-[#f9fafb] dark:bg-transparent transition-colors duration-300">
      <CalendarView />
    </div>
  );
};

export default CalendarPage;
