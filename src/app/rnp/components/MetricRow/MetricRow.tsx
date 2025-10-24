import React, { useState } from 'react';
import styles from './MetricRow.module.scss';
import {LinkButton} from "@/shared/ui/link-button";
import Popover from "@/shared/ui/popover";
import ChevronDownIcon from "../../../../../public/images/icons/ChevronDownIcon";
import BlackTooltip from "@/shared/ui/black-tooltip/BlackTooltip";

interface MetricRowProps {
    title: string;
    labels: [string, string];
    values: [string, string];
    hasBorder?: boolean;
    linkButtonTitle?: [string, string];
}

export const MetricRow: React.FC<MetricRowProps> = ({ 
    title, 
    labels, 
    values,
    hasBorder = true,
    linkButtonTitle
}) => {
    const [isPopoverOpen, setIsPopoverOpen] = useState(false);
    const [showInstruction, setShowInstruction] = useState(false);
    const [selectedValue, setSelectedValue] = useState(linkButtonTitle?.[0] || '');

    const toggleInstruction = () => {
        setShowInstruction(!showInstruction);
        setIsPopoverOpen(!isPopoverOpen);
    }

    const handleSelectValue = (value: string) => {
        setSelectedValue(value);
        setIsPopoverOpen(false);
        setShowInstruction(false);
    }

    return (
        <div className={`${styles.row} ${hasBorder ? styles.rowBorderBottom : ''}`}>
            <div className={styles.titleCell}>
                <div className={styles.titleText}>
                    {title}
                    <BlackTooltip tooltipText="Доп. информация" top={-10} left={20}>
                        <span className="infoItem">ⓘ</span>
                    </BlackTooltip>
                    {linkButtonTitle && (
                            <Popover
                                isOpen={isPopoverOpen}
                                onClose={() => setIsPopoverOpen(false)}
                                content={
                                <div className={styles.dropdownContent}>
                                    <div 
                                        className={styles.dropdownItem}
                                        onClick={() => handleSelectValue(linkButtonTitle[0])}
                                    >
                                        {linkButtonTitle[0]}
                                    </div>
                                    <div 
                                        className={styles.dropdownItem}
                                        onClick={() => handleSelectValue(linkButtonTitle[1])}
                                    >
                                        {linkButtonTitle[1]}
                                    </div>
                                </div>}>
                                <LinkButton
                                    size="small"
                                    onClick={toggleInstruction}
                                    icon={
                                        <ChevronDownIcon
                                            width={16}
                                            height={16}
                                            color="#5911B7"
                                            className={`${styles.chevronIcon} ${showInstruction ? styles.rotated : ''}`}
                                        />}
                                >
                                    {selectedValue}
                                </LinkButton>
                            </Popover>
                    )}
                </div>
            </div>
            <div className={styles.labelsColumn}>
                <div className={styles.labelTop}>
                    <div className={styles.labelText}>
                        {labels[0]}
                    </div>
                </div>
                <div className={styles.labelBottom}>
                    <div className={styles.labelText}>
                        {labels[1]}
                    </div>
                </div>
            </div>
            <div className={styles.valuesColumn}>
                <div className={styles.valueTop}>
                    <div className={styles.valueText}>
                        {values[0]}
                    </div>
                </div>
                <div className={styles.valueBottom}>
                    <div className={styles.valueText}>
                        {values[1]}
                    </div>
                </div>
            </div>
        </div>
    );
};


