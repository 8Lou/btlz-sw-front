'use client';
import React, { useEffect, useState } from 'react';
import styles from './educationModal.module.scss';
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
  const [isShowEducation, setShowEducation] = useState(false);
  const [showPlayerModal, setShowPlayerModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const pathname = usePathname();
  const allEducations = readFromLocalStorage('education');
  const pathnameSegments = (pathname ?? '').split('/').filter(Boolean);
  const curEducationPageName = educationPages.find((pageName) => pathnameSegments.includes(pageName));

  useEffect(() => {
    if (!allEducations) {
      saveToLocalStorage(
        'education',
        educationPages.reduce((acc, pageName) => {
          return {
            ...acc,
            [pageName]: true,
          };
        }, {}),
      );

      return;
    }

    const cur = educationPages.find((pageName) => pathnameSegments.includes(pageName));
    setShowEducation(readFromLocalStorage('education')[cur || '']);
  }, [allEducations, curEducationPageName, pathnameSegments]);

  const onSkip = () => {
    if (!curEducationPageName) {
      return;
    }
    saveToLocalStorage('education', { ...allEducations, [curEducationPageName]: false });
    setShowEducation(false);
  };

  if (!isShowEducation || !educationPages.find((pageName) => pathnameSegments.includes(pageName))) {
    return null;
  }

  return [
    <Modal key={1} forceStyles={educationModalWpStyles} isOpen={isShowEducation}>
      <div className={styles.educationModal}>
        <div className={styles.inner}>
          <div className={styles.information}>
            <div className={styles.left}>
              <VideoFilePlayIcon />
            </div>
            <div className={styles.right}>
              <div className={styles.title}>Обучающее видео</div>
              <div className={styles.text}>
                {modalTitle[(curEducationPageName as keyof typeof modalTitle) || '']}. Как
                пользоваться разделом.
              </div>
            </div>
          </div>
          <div className={styles.buttons}>
            <div className={styles.line}></div>
            <div className={styles.buttonsInner}>
              <Button className={'f-s-11'} type="button" variant="ghost" onClick={onSkip}>
                Пропустить
              </Button>
              <Button
                className={'f-s-11'}
                type="button"
                variant="ghost"
                onClick={setShowPlayerModal as () => void}
              >
                Смотреть
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Modal>,
    <Modal
      key={'2'}
      isOpen={showPlayerModal}
      onClose={onSkip}
    >
      <div className={styles.iframeWp}>
        {loading
          ? <Spinner className={styles.spinnerContainer} />
          : <div className={styles.iframeHeader}>
              <span>Обучающий ролик - РНП</span>
              <Button variant="ghost" onClick={onSkip} size='sm' className={styles.closeButton}>
                <CrossLit className={styles.closeIcon} color='#99A1B7' />
              </Button>
            </div>
        }
        
        <iframe
          src={educationVideos[curEducationPageName as keyof typeof educationVideos]}
          frameBorder="0"
          allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
          allowFullScreen
          title="Обучение"
          width={'100%'}
          height={'100%'}
          onLoad={() => setLoading(false)}
        />
        <div>{/*<ReactPlayer url="https://www.example.com/audio.mp3" controls />*/}</div>
      </div>
    </Modal>,
  ];
};

export default EducationModal;
