import { lazy } from "react";
import type { Translations } from "../i18n/pt";
import ModalButton from "./ModalButton";

interface Props {
  lang: string;
  ctaLabel?: string;
  transferType?: string;
  modalTitle?: string;
  pickupPlaceholder?: string;
  dropoffPlaceholder?: string;
  translations: {
    transfer: Translations["transfer"];
  };
}

const loadInner = () => import("./TransferBookingModalInner.tsx");
const TransferBookingModalInner = lazy(loadInner);

export default function TransferBookingModal(props: Props) {
  return (
    <ModalButton
      label={props.ctaLabel ?? props.translations.transfer.cta}
      preload={loadInner}
    >
      {(modalProps) => <TransferBookingModalInner {...props} {...modalProps} />}
    </ModalButton>
  );
}
