"use client";

import { useEffect } from "react";
import { Link } from "@/lib/router-compat";
import Logo from "../Logo/Logo";
import Container from "../Container/Container";
import { useDispatch, useSelector } from "react-redux";
import content from "./content";
import fmtmLogo from "../../../assets/img/fmtm.png";
import {
  fetchLegalDocuments,
  legalTitle,
  TYPE_ORDER,
  typeToSlug,
  LEGAL_TYPE_LABEL,
  type LegalDocument,
} from "../../../store/legal/legalSlice";

function Footer() {
  const dispatch = useDispatch<any>();
  const lang = useSelector((state: any) => state.lang.lang) as
    | "uz"
    | "ru"
    | "en";
  const legalDocs = useSelector(
    (state: any) => (state.legal?.list ?? []) as LegalDocument[]
  );

  useEffect(() => {
    if (legalDocs.length === 0) {
      dispatch(fetchLegalDocuments());
    }
  }, [dispatch, legalDocs.length]);

  // Order docs by canonical type sequence; show only known types.
  const sortedDocs = TYPE_ORDER.map((t) =>
    legalDocs.find((d) => d.type === t)
  ).filter((d): d is LegalDocument => Boolean(d));

  const legalTitleText =
    lang === "ru" ? "Документы" : lang === "en" ? "Documents" : "Hujjatlar";

  const getLocalizedText = (content) => {
    return content && content[lang] ? content[lang] : content;
  };
  return (
    <footer>
      <Container>
        <div className="footer_container_wrapper">
          <div className="footer_conteirner">
            <div className="footer_conteirner_logo footer_conteirner_desc">
              <Logo large={true} />
              <p className="footer_conteirner_descrioption">
                {getLocalizedText(content.description)}
              </p>
              <div className="footer_partnership">
                <h3 className="footer_partnership_title">
                  {getLocalizedText(content.partnership.title)}
                </h3>
                <div className="footer_partnership_item">
                  <img
                    src={fmtmLogo.src}
                    width={250}
                    height={288}
                    loading="lazy"
                    alt="FMTM"
                    className="footer_partnership_logo"
                  />
                  <span className="footer_partnership_name">
                    {getLocalizedText(content.partnership.name)}
                  </span>
                </div>
              </div>
            </div>

            <div className="footer_info">
              <h2 className="footer_info_title">{legalTitleText}</h2>
              <div className="info__container">
                {sortedDocs.length > 0
                  ? sortedDocs.map((d) => (
                      <Link
                        key={d.id}
                        href={`/legal/${typeToSlug(d.type)}`}
                        className="info__container_link"
                      >
                        {legalTitle(d, lang)}
                      </Link>
                    ))
                  : TYPE_ORDER.map((type) => (
                      <Link
                        key={type}
                        href={`/legal/${typeToSlug(type)}`}
                        className="info__container_link"
                      >
                        {LEGAL_TYPE_LABEL[type][lang]}
                      </Link>
                    ))}
              </div>
            </div>

            <div className="footer_info  footer_container_social">
              <h2 className="footer_info_title">
                {getLocalizedText(content.contact.title)}
              </h2>
              <div className="info__container info__container_social">
                <a
                  href={content.contact.telegram.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="info__container_link footer_telegram"
                >
                  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="currentColor">
                    <path d="M21.9 4.3 18.7 19.4c-.2 1-.9 1.3-1.7.8l-4.8-3.5-2.3 2.2c-.3.3-.5.5-1 .5l.3-4.9 8.9-8c.4-.3-.1-.5-.6-.2L6.5 13.2 1.8 11.7c-1-.3-1-1 .2-1.5L20.6 3c.9-.3 1.6.2 1.3 1.3z" />
                  </svg>
                  Telegram: {content.contact.telegram.label}
                </a>
              </div>
            </div>
          </div>

          <div className="footer_container_end">
            {getLocalizedText(content.end)}
          </div>
        </div>
      </Container>
    </footer>
  );
}

export default Footer;