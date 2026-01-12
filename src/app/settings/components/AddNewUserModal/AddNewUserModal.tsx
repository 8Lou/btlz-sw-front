import React, { CSSProperties, Dispatch, SetStateAction, useState } from 'react';
import Modal from '@/shared/ui/modal/Modal';
import styles from '@/app/settings/components/TokensAndCabinets/TokensAndCabinets.module.scss';
import Button from '@/shared/ui/button/Button';
import { Select } from '@/shared/ui/select/Select';
import Input from '@/shared/ui/input/Input';
import { useWorkspace } from '@/contexts/WorkspaceContext';
import { useParams } from 'next/navigation';
import { inviteAdmin } from '@/api/api';
import { useToast } from '@/contexts/ToastContext/ToastContext';
import { ToastType } from '@/contexts/ToastContext/types';
import Spinner from '@/shared/ui/spinner/Spinner';
import { useAuth } from '@/contexts/AuthContext';
import { canInviteUsers, getActorRole } from '@/app/settings/permissions/roleAccess';
import { Cabinet } from '@/app/settings/types/types';

const modalStyles = {
  position: 'absolute',
  top: 10,
  right: 10,
  width: '500px',
  height: '100%',
} as CSSProperties;

interface PropTypes {
  isOpen: boolean;
  onClose: Dispatch<SetStateAction<boolean>>;
  setOpenModalConfirmAddUser?: Dispatch<SetStateAction<boolean>>;
  cabinets?: Cabinet[];
}


const AddNewUserModal = ({ isOpen, onClose, setOpenModalConfirmAddUser, cabinets = [] }: PropTypes) => {
  const { workspace } = useWorkspace();
  const { user: currentUser } = useAuth();
  const params = useParams();
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [selectedCabinetSid, setSelectedCabinetSid] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const workspaceId = params?.id as string;

  const allCabinetsValue = '__ALL_CABINETS__';
  const cabinetOptions = cabinets.map((cabinet) => cabinet.sid);
  const cabinetOptionsWithAll = cabinetOptions.length > 0 ? [allCabinetsValue, ...cabinetOptions] : [];
  const getCabinetName = (sid: string) => {
    if (sid === allCabinetsValue) return 'Все';
    const cabinet = cabinets.find((c) => c.sid === sid);
    return cabinet?.name || sid;
  };

  const actorRole = getActorRole({ workspaceOwnerId: workspace?.ownerId, currentUserId: currentUser?.id });
  const canInvite = canInviteUsers(actorRole);

  const closeModal = () => {
    onClose(false);
    setEmail('');
    setSelectedCabinetSid('');
  };

  const handleSave = async () => {
    if (!canInvite) {
      showToast('Недостаточно прав', ToastType.Error);
      return;
    }
    if (!email) {
      showToast('Введите email', ToastType.Error);
      return;
    }

    if (!selectedCabinetSid) {
      showToast('Выберите кабинет', ToastType.Error);
      return;
    }

    if (!workspaceId) {
      showToast('Ошибка: не найден workspaceId', ToastType.Error);
      return;
    }

    setIsLoading(true);
    try {
      const cabinetIds =
        selectedCabinetSid === allCabinetsValue ? cabinetOptions : [selectedCabinetSid];
      const response = await inviteAdmin<{ message: string }>(workspaceId, {
        email,
        cabinetIds,
      });
      showToast(response.message, ToastType.Access);
      closeModal();
      if (setOpenModalConfirmAddUser) {
        setOpenModalConfirmAddUser(true);
      }
    } catch (e) {
      if (e instanceof Error) {
        showToast(e.message, ToastType.Error);
      } else {
        showToast('Ошибка при отправке приглашения', ToastType.Error);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal
      forceStyles={modalStyles}
      size="md"
      title="Новый пользователь"
      isOpen={isOpen}
      onClose={closeModal}
      closeOnOverlayClick
      additionalButtonsTop={
        <div className={styles.modalActions}>
          <div className={styles.modalActionsClose}>
            <Button variant="outline" onClick={closeModal}>
              Отмена
            </Button>
          </div>
          <div className={styles.modalActionsAdd}>
            <Button
              variant="primary"
              onClick={handleSave}
              disabled={isLoading || !canInvite}
            >
              {isLoading ? <Spinner /> : 'Сохранить'}
            </Button>
          </div>
        </div>
      }
    >
      <div className={styles.contentClassName}>
        <Input
          placeholder="Введите email"
          label="Введите email нового пользователя"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          type="email"
          disabled={!canInvite}
        />
        <Select
          placeholder="Выберите кабинет"
          value={selectedCabinetSid}
          onChange={(value) => setSelectedCabinetSid(value)}
          options={cabinetOptionsWithAll}
          renderOption={(sid) => getCabinetName(sid)}
          label="Кабинеты"
          disabled={cabinetOptions.length === 0 || !canInvite}
        />
        {cabinetOptions.length === 0 && (
          <div style={{ color: '#999', fontSize: '14px', marginTop: '8px' }}>
            Нет доступных кабинетов
          </div>
        )}
      </div>
    </Modal>
  );
};

export default AddNewUserModal;