import React from 'react';
import { Button } from '@/components/ui/Button';

export default function NotFound() {
    return (
        <div className="flex flex-col items-center justify-center min-h-[70vh] px-6 text-center py-20">
            <div className="relative mb-8 flex justify-center items-center">
                {/* Large background text with a gap for the "0" */}
                <h1 className="text-[120px] md:text-[200px] font-black text-brand-navy/5 leading-none select-none flex items-center gap-2 md:gap-4">
                    <span>4</span>
                    <span className="w-[84px] md:w-[140px]"></span>
                    <span>4</span>
                </h1>

                <div className="absolute inset-0 flex items-center justify-center">
                    <div className="bg-white rounded-[50%] shadow-2xl border border-gray-50 flex items-center justify-center w-[84px] h-[100px] md:w-[140px] md:h-[180px]">
                        <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="text-brand-accent animate-pulse w-[45px] h-[45px] md:w-[75px] md:h-[75px]"
                        >
                            <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 13.1V16c0 .6.4 1 1 1h2" />
                            <circle cx="7" cy="17" r="2" />
                            <path d="M9 17h6" />
                            <circle cx="17" cy="17" r="2" />
                        </svg>
                    </div>
                </div>
            </div>

            <h2 className="text-[32px] md:text-[42px] font-bold text-brand-navy mb-4">
                Дорога закінчилася не там
            </h2>

            <p className="text-gray-500 text-[18px] max-w-[550px] mb-12 leading-relaxed">
                Схоже, ви натрапили на бездоріжжя. Сторінка, яку ви шукаєте, не існує або була переміщена.
                Поверніться на головну, щоб продовжити свою подорож з Drivefy.
            </p>

            <Button link="/" width="280px" height="60px" className="text-[18px] shadow-lg shadow-brand-accent/20">
                Повернутися на головну
            </Button>

        </div>
    );
}