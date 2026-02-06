import { CSSProperties } from 'react';

export const educationModalWpStyles = {
  backgroundPosition: 'center center',
  position: 'absolute',
  bottom: 10,
  right: 10,
  width: '288px',
} as CSSProperties;

export const educationVideos = {
  checklist: 'https://vk.com/video_ext.php?oid=-22822305&id=456241864&hd=2',
  external: 'https://vk.com/video_ext.php?oid=-22822305&id=456241864&hd=2',
  forgot: 'https://vk.com/video_ext.php?oid=-22822305&id=456241864&hd=2',
  promotions: 'https://vk.com/video_ext.php?oid=-22822305&id=456241864&hd=2',
  rnp: 'https://rutube.ru/play/embed/acd6db93d39ad09a1f795cddc2318805/?p=QQ6RZeTipeq1X6O2LPt-pw',
  unit: 'https://vk.com/video_ext.php?oid=-22822305&id=456241864&hd=2',
};

export const educationPages = Object.keys(educationVideos);

export const modalTitle = {
  checklist: 'Чек-лист',
  external: 'Планирование',
  forgot: '',
  promotions: 'Раздачи',
  rnp: 'РНП',
  unit: 'Unit экономика',
};