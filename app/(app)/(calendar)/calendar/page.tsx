// app/calendar/page.js
"use client";

import Header from "@/components/Header/Header";
import React, { useState, useMemo } from "react";

const Calendar = () => {
  const [selectedDate, setSelectedDate] = useState(new Date(2021, 0, 10));
  const [currentMonth, setCurrentMonth] = useState(new Date(2021, 0, 10));

  const change = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newDate = new Date(e.target.value);
    setSelectedDate(newDate);
    setCurrentMonth(newDate);
  };

  const goToPrevMonth = () => {
    setCurrentMonth(
      new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1),
    );
  };

  const goToNextMonth = () => {
    setCurrentMonth(
      new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1),
    );
  };

  const goToToday = () => {
    const today = new Date();
    setSelectedDate(today);
    setCurrentMonth(today);
  };

  const calendarDays = useMemo(
    () => generateCalendarDays(currentMonth),
    [currentMonth],
  );

  const isSelectedMonth =
    selectedDate.getMonth() === currentMonth.getMonth() &&
    selectedDate.getFullYear() === currentMonth.getFullYear();

  return (
    <div className="m-2 md:m-10 mt-24 p-2 md:p-10 bg-white rounded-3xl">
      <Header category="App" title="Calendar" />

      <div className="max-w-5xl mx-auto mt-6">
        {/* Calendar Card */}
        <div className="bg-white border border-gray-200 rounded-2xl shadow-lg overflow-hidden">
          {/* Toolbar */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
            <div className="flex items-center gap-3">
              <button
                onClick={goToPrevMonth}
                className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-600 transition"
                aria-label="Previous month"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 19l-7-7 7-7"
                  />
                </svg>
              </button>
              <h2 className="text-xl font-semibold text-gray-800 min-w-[180px] text-center">
                {currentMonth.toLocaleString("default", {
                  month: "long",
                  year: "numeric",
                })}
              </h2>
              <button
                onClick={goToNextMonth}
                className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-600 transition"
                aria-label="Next month"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </button>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={goToToday}
                className="px-4 py-2 text-sm font-medium text-blue-600 border border-blue-200 rounded-lg hover:bg-blue-50 transition"
              >
                Today
              </button>
              <input
                type="date"
                value={selectedDate.toISOString().split("T")[0]}
                onChange={change}
                className="px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Days of week header */}
          <div className="grid grid-cols-7 bg-gray-50 border-b border-gray-100">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
              <div
                key={day}
                className="py-3 text-center text-xs font-semibold uppercase tracking-wider text-gray-500"
              >
                {day}
              </div>
            ))}
          </div>

          {/* Calendar grid */}
          <div className="grid grid-cols-7 auto-rows-fr">
            {calendarDays.map((day, index) => {
              const isSelected =
                day.isCurrentMonth &&
                isSelectedMonth &&
                day.date === selectedDate.getDate();

              return (
                <div
                  key={index}
                  onClick={() => {
                    if (day.isCurrentMonth) {
                      setSelectedDate(
                        new Date(
                          currentMonth.getFullYear(),
                          currentMonth.getMonth(),
                          day.date,
                        ),
                      );
                    }
                  }}
                  className={`
                    relative min-h-[90px] p-2 border-b border-r border-gray-100
                    transition-colors cursor-pointer
                    ${!day.isCurrentMonth ? "bg-gray-50/60 text-gray-400" : "bg-white text-gray-700 hover:bg-blue-50/50"}
                    ${isSelected ? "bg-blue-100 hover:bg-blue-100 ring-2 ring-inset ring-blue-500" : ""}
                    ${index % 7 === 6 ? "border-r-0" : ""}
                  `}
                >
                  <div className="flex justify-end">
                    <span
                      className={`
                        inline-flex items-center justify-center w-7 h-7 text-sm rounded-full
                        ${day.isToday && !isSelected ? "bg-blue-600 text-white font-semibold" : ""}
                        ${isSelected ? "bg-blue-600 text-white font-semibold" : ""}
                      `}
                    >
                      {day.date}
                    </span>
                  </div>

                  {/* Sample event indicators */}
                  {day.isCurrentMonth && day.date % 5 === 0 && (
                    <div className="mt-1">
                      <div className="text-[10px] px-1.5 py-0.5 rounded bg-blue-100 text-blue-700 truncate">
                        Meeting
                      </div>
                    </div>
                  )}
                  {day.isCurrentMonth && day.date % 7 === 0 && (
                    <div className="mt-1">
                      <div className="text-[10px] px-1.5 py-0.5 rounded bg-green-100 text-green-700 truncate">
                        Review
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Selected date info */}
        <div className="mt-4 px-6 py-4 bg-gray-50 rounded-xl border border-gray-200 flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wider">
              Selected Date
            </p>
            <p className="text-lg font-semibold text-gray-800">
              {selectedDate.toLocaleDateString("en-US", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-500 uppercase tracking-wider">
              Events
            </p>
            <p className="text-lg font-semibold text-gray-800">
              {selectedDate.getDate() % 5 === 0 ||
              selectedDate.getDate() % 7 === 0
                ? "1 event"
                : "No events"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

const generateCalendarDays = (date: Date) => {
  const year = date.getFullYear();
  const month = date.getMonth();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startingDayOfWeek = firstDay.getDay();
  const daysInMonth = lastDay.getDate();

  const days = [];
  const today = new Date();

  // Previous month's trailing days
  const prevMonthLastDay = new Date(year, month, 0).getDate();
  for (let i = startingDayOfWeek - 1; i >= 0; i--) {
    days.push({
      date: prevMonthLastDay - i,
      isCurrentMonth: false,
      isToday: false,
    });
  }

  // Current month's days
  for (let i = 1; i <= daysInMonth; i++) {
    days.push({
      date: i,
      isCurrentMonth: true,
      isToday:
        i === today.getDate() &&
        month === today.getMonth() &&
        year === today.getFullYear(),
    });
  }

  // Next month's leading days
  const remainingDays = 42 - days.length;
  for (let i = 1; i <= remainingDays; i++) {
    days.push({
      date: i,
      isCurrentMonth: false,
      isToday: false,
    });
  }

  return days;
};

export default Calendar;
