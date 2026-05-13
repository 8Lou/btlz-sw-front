'use client';

import React, { useEffect, useState, useMemo } from 'react';
import VideoFilePlayIcon from '@/icons/VideoFilePlayIcon';
import Button from '@/shared/ui/button/Button';
import {
  educationModalWpStyles,
  educationPages,
  educationVideos,
  modalTitle,
} from '@/components/Education/consts';
import Modal from '@/shared/ui/modal/Modal';
import Spinner from '@/shared/ui/spinner/Spinner';
import { usePathname } from 'next/navigation';
import { readFromLocalStorage, saveToLocalStorage } from '@/utils/webUtils';
import { CrossLit } from '@/public/images/icons';

const EducationModal = () => {
  const [mounted, setMounted] = useState(false);
  const [isShowEducation, setShowEducation] = useState(false);
  const [showPlayerModal, setShowPlayerModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const pathname = usePathname();
  const curEducationPageName = useMemo(
    () => educationPages.find((pageName) => (pathname ?? '').includes(pageName)),
    [pathname],
  );

  useEffect(() => {
    setMounted(true);

    if (!curEducationPageName) return;

    const allEducations = readFromLocalStorage('education');

    if (!allEducations) {
      const initial = Object.fromEntries(educationPages.map((page) => [page, true]));

      saveToLocalStorage('education', initial);
      setShowEducation(true);

      return;
    }

    setShowEducation(!!allEducations[curEducationPageName]);
  }, [curEducationPageName]);

  const handleSkip = () => {
    if (!curEducationPageName) return;

    const all = readFromLocalStorage('education') || {};

    saveToLocalStorage('education', { ...all, [curEducationPageName]: false });
    setShowEducation(false);
    setShowPlayerModal(false);
  };

  const handleWatchVideo = () => {
    setLoading(true);
    setShowPlayerModal(true);
  };

  const handleClosePlayer = () => {
    setShowPlayerModal(false);
    handleSkip();
  };

  if (!mounted || !isShowEducation || !curEducationPageName) {
    return null;
  }

  const titleText = modalTitle[curEducationPageName as keyof typeof modalTitle] || 'Инструкция';

  return (
    <>
      <Modal forceStyles={educationModalWpStyles} isOpen={isShowEducation}>
        <div className="bg-white rounded-2xl p-6 shadow-xl max-w-[360px] w-full mx-auto">
          <div className="flex gap-4 items-start mb-6">
            <div className="flex-shrink-0">
              <VideoFilePlayIcon />
            </div>
            <div className="flex flex-col gap-2">
              <div className="text-[18px] font-bold text-gray-900 leading-tight">
                Обучающее видео
              </div>
              <div className="text-[14px] text-gray-700 leading-snug">
                {titleText}. Как пользоваться разделом.
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-gray-200 flex gap-3 w-full">
            <Button
              size="sm"
              variant="primary"
              className="flex-1 justify-center h-10"
              onClick={handleWatchVideo}
            >
              Смотреть
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="flex-1 justify-center h-10 text-gray-600 border-gray-300"
              onClick={handleSkip}
            >
              Пропустить
            </Button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={showPlayerModal} onClose={handleClosePlayer}>
        <div className="relative w-full max-w-225 aspect-video bg-black rounded-lg overflow-hidden">
          {loading && (
            <div className="absolute inset-0 flex items-center justify-center bg-white/80 z-10">
              <Spinner className="w-12 h-12" />
            </div>
          )}

          {!loading && (
            <div className="absolute top-0 left-0 right-0 h-15.75 flex items-center justify-between px-4 bg-white border-b border-gray-100 z-20">
              <span className="text-lg font-bold text-gray-900">Обучающий ролик — {titleText}</span>
              <Button
                variant="ghost"
                onClick={handleClosePlayer}
                size="sm"
                className="w-9 h-9 p-0 flex items-center justify-center"
              >
                <CrossLit className="w-3 h-3" color="var(--color-gray-500)" />
              </Button>
            </div>
          )}
          <iframe
            src={educationVideos[curEducationPageName as keyof typeof educationVideos]}
            frameBorder="0"
            allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
            allowFullScreen
            title="Обучение"
            className={`w-full h-full ${!loading ? 'pt-15.75' : ''}`}
            onLoad={() => setLoading(false)}
          />
        </div>
      </Modal>
    </>
  );
};

export default EducationModal;
