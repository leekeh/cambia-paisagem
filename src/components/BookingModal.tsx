import { lazy } from "react";
import type { Translations } from "../i18n/pt";
import ModalButton from "./ModalButton";

interface Props {
  tourTitle: string;
  tourSlug: string;
  lang: string;
  translations: {
    booking: Translations["booking"];
    tours: { book: Translations["tours"]["book"] };
  };
}

const loadInner = () => import("./BookingModalInner.tsx");
const BookingModalInner = lazy(loadInner);

export default function BookingModal(props: Props) {
  return (
    <ModalButton
      label={props.translations.tours.book}
      preload={loadInner}
      style={{ minWidth: 180 }}
    >
      {(modalProps) => <BookingModalInner {...props} {...modalProps} />}
    </ModalButton>
  );
}
