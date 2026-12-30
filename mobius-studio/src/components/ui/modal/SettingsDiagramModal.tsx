import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { studioToast } from "../ToastManager";

export interface DiagramSettingsValues {
    title: string;
    author: string;
    version: string;
    description: string;
    cartoucheVisible: boolean;
}

export interface DiagramStats {
    entities: number;
    associations: number;
    inheritances: number;
    cifs: number;
}

export interface SettingsDiagramModalProps<D extends string = string> {
    isOpen: boolean;
    onClose: () => void;
    diagramUuid: string | null;
    values: DiagramSettingsValues;
    onSave: (values: DiagramSettingsValues) => void;
    dialect: D;
    dialectOptions: { value: D; label: string }[];
    onDialectChange: (dialect: D) => void;
    isPublic: boolean;
    isSaving?: boolean;
    onTogglePublic: (next: boolean) => void | Promise<void>;
    stats?: DiagramStats;
}

const TITLE_MAX = 120;

export function SettingsDiagramModal<D extends string = string>(props: SettingsDiagramModalProps<D>) {
    if (!props.isOpen) return null;
    return createPortal(<SettingsDialog {...props} />, document.body);
}

function SettingsDialog<D extends string>({
                                              onClose,
                                              diagramUuid,
                                              values: rawValues,
                                              onSave,
                                              dialect,
                                              dialectOptions,
                                              onDialectChange,
                                              isPublic,
                                              isSaving = false,
                                              onTogglePublic,
                                              stats,
                                          }: SettingsDiagramModalProps<D>) {
    const values: DiagramSettingsValues = {
        title: rawValues?.title ?? "",
        author: rawValues?.author ?? "",
        version: rawValues?.version ?? "",
        description: rawValues?.description ?? "",
        cartoucheVisible: rawValues?.cartoucheVisible ?? true,
    };

    const [title, setTitle] = useState(values.title);
    const [author, setAuthor] = useState(values.author);
    const [version, setVersion] = useState(values.version);
    const [description, setDescription] = useState(values.description);
    const [cartoucheVisible, setCartoucheVisible] = useState(values.cartoucheVisible);
    const [draftDialect, setDraftDialect] = useState<D>(dialect);

    const titleTrimmed = title.trim();
    const isDirty =
        titleTrimmed !== values.title.trim() ||
        author.trim() !== values.author.trim() ||
        version.trim() !== values.version.trim() ||
        description !== values.description ||
        cartoucheVisible !== values.cartoucheVisible ||
        draftDialect !== dialect;
    const canSave = isDirty && titleTrimmed.length > 0;

    const handleSave = () => {
        if (!canSave) return;
        onSave({
            title: titleTrimmed,
            author: author.trim(),
            version: version.trim(),
            description,
            cartoucheVisible,
        });
        if (draftDialect !== dialect) onDialectChange(draftDialect);
        onClose();
    };

    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [onClose]);

    const handleCopyLink = async () => {
        if (!diagramUuid) return;
        try {
            await navigator.clipboard.writeText(`${window.location.origin}/mcd/${diagramUuid}`);
            studioToast.success("Lien copié", "Le lien du diagramme a été copié dans le presse-papiers.");
        } catch {
            studioToast.error("Copie impossible", "L'accès au presse-papiers a été refusé par le navigateur.");
        }
    };

    return (
        <div style={overlayStyle} onMouseDown={onClose}>
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="diagram-settings-title"
                style={dialogStyle}
                onMouseDown={(e) => e.stopPropagation()}
            >
                <header style={headerStyle}>
                    <h2 id="diagram-settings-title" style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>
                        <i className="ti ti-settings" style={{ marginRight: 8 }} />
                        Paramètres du diagramme
                    </h2>
                    <button type="button" onClick={onClose} style={iconButtonStyle} aria-label="Fermer">
                        <i className="ti ti-x" />
                    </button>
                </header>

                <div style={bodyStyle}>
                    <Section title="Informations">
                        <Field label="Titre" hint={`${title.length}/${TITLE_MAX}`}>
                            <input
                                autoFocus
                                value={title}
                                maxLength={TITLE_MAX}
                                onChange={(e) => setTitle(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter") handleSave();
                                }}
                                placeholder="Sans titre"
                                style={{ ...inputStyle, borderColor: titleTrimmed ? "#3f3f46" : "#dc2626" }}
                            />
                            {!titleTrimmed && <span style={errorStyle}>Le titre ne peut pas être vide.</span>}
                        </Field>

                        <div style={{ display: "grid", gridTemplateColumns: "1fr 120px", gap: 12 }}>
                            <Field label="Auteur">
                                <input value={author} onChange={(e) => setAuthor(e.target.value)} style={inputStyle} />
                            </Field>
                            <Field label="Version">
                                <input value={version} onChange={(e) => setVersion(e.target.value)} placeholder="1.0" style={inputStyle} />
                            </Field>
                        </div>

                        <Field label="Description">
                            <textarea
                                rows={3}
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                placeholder="À quoi sert ce modèle ?"
                                style={{ ...inputStyle, resize: "vertical" }}
                            />
                        </Field>
                    </Section>

                    <Section title="Affichage">
                        <ToggleRow
                            label="Cartouche d'informations (vue MLD)"
                            description="Affiche le titre, l'auteur, la version et le dialecte sur le schéma logique."
                            checked={cartoucheVisible}
                            onChange={setCartoucheVisible}
                        />
                    </Section>

                    <Section title="Génération SQL">
                        <Field label="Dialecte">
                            <select value={draftDialect} onChange={(e) => setDraftDialect(e.target.value as D)} style={inputStyle}>
                                {dialectOptions.map((o) => (
                                    <option key={o.value} value={o.value}>
                                        {o.label}
                                    </option>
                                ))}
                            </select>
                        </Field>
                    </Section>

                    <Section title="Partage">
                        <ToggleRow
                            label="Diagramme public"
                            description={
                                diagramUuid
                                    ? "Rend le diagramme accessible via son lien. Appliqué immédiatement."
                                    : "Le diagramme sera enregistré pour pouvoir être partagé. Appliqué immédiatement."
                            }
                            checked={isPublic}
                            disabled={isSaving}
                            onChange={(next) => void onTogglePublic(next)}
                        />
                        {diagramUuid && (
                            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                                <code style={codeStyle}>{diagramUuid}</code>
                                <button type="button" onClick={handleCopyLink} style={secondaryButtonStyle}>
                                    <i className="ti ti-link" /> Copier le lien
                                </button>
                            </div>
                        )}
                    </Section>

                    {stats && (
                        <Section title="Contenu">
                            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8 }}>
                                <Stat label="Entités" value={stats.entities} />
                                <Stat label="Associations" value={stats.associations} />
                                <Stat label="Héritages" value={stats.inheritances} />
                                <Stat label="Contraintes" value={stats.cifs} />
                            </div>
                        </Section>
                    )}
                </div>

                <footer style={footerStyle}>
                    <button type="button" onClick={onClose} style={secondaryButtonStyle}>
                        Annuler
                    </button>
                    <button
                        type="button"
                        onClick={handleSave}
                        disabled={!canSave}
                        style={{ ...primaryButtonStyle, opacity: canSave ? 1 : 0.45, cursor: canSave ? "pointer" : "not-allowed" }}
                    >
                        Enregistrer
                    </button>
                </footer>
            </div>
        </div>
    );
}


function Section({ title, children }: { title: string; children: ReactNode }) {
    return (
        <section style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <h3 style={{ margin: 0, fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "#71717a" }}>
                {title}
            </h3>
            {children}
        </section>
    );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
    return (
        <label style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <span style={{ display: "flex", justifyContent: "space-between", fontSize: 12, fontWeight: 600, color: "#d4d4d8" }}>
                {label}
                {hint && <span style={{ fontWeight: 400, color: "#71717a" }}>{hint}</span>}
            </span>
            {children}
        </label>
    );
}

function ToggleRow({
                       label,
                       description,
                       checked,
                       disabled = false,
                       onChange,
                   }: {
    label: string;
    description?: string;
    checked: boolean;
    disabled?: boolean;
    onChange: (next: boolean) => void;
}) {
    return (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                <span style={{ fontSize: 13, fontWeight: 600 }}>{label}</span>
                {description && <span style={{ fontSize: 12, color: "#a1a1aa" }}>{description}</span>}
            </div>
            <button
                type="button"
                role="switch"
                aria-checked={checked}
                aria-label={label}
                disabled={disabled}
                onClick={() => onChange(!checked)}
                style={{
                    flexShrink: 0,
                    width: 40,
                    height: 22,
                    borderRadius: 11,
                    border: "none",
                    padding: 2,
                    background: checked ? "#16a34a" : "#3f3f46",
                    cursor: disabled ? "not-allowed" : "pointer",
                    opacity: disabled ? 0.6 : 1,
                    transition: "background 0.15s ease",
                    display: "flex",
                    justifyContent: checked ? "flex-end" : "flex-start",
                }}
            >
                <span style={{ width: 18, height: 18, borderRadius: "50%", background: "#fff" }} />
            </button>
        </div>
    );
}

function Stat({ label, value }: { label: string; value: number }) {
    return (
        <div style={{ padding: "8px 10px", borderRadius: 8, background: "#0c0c0e", border: "1px solid #27272a" }}>
            <div style={{ fontSize: 18, fontWeight: 700 }}>{value}</div>
            <div style={{ fontSize: 11, color: "#a1a1aa" }}>{label}</div>
        </div>
    );
}


const overlayStyle: CSSProperties = {
    position: "fixed",
    inset: 0,
    zIndex: 2000,
    background: "rgba(0,0,0,0.6)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
};

const dialogStyle: CSSProperties = {
    width: "min(560px, 100%)",
    maxHeight: "calc(100vh - 32px)",
    display: "flex",
    flexDirection: "column",
    borderRadius: 12,
    background: "#18181b",
    border: "1px solid #27272a",
    boxShadow: "0 24px 64px rgba(0,0,0,0.6)",
    color: "#e4e4e7",
};

const headerStyle: CSSProperties = {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "14px 18px",
    borderBottom: "1px solid #27272a",
};

const bodyStyle: CSSProperties = {
    padding: 18,
    overflowY: "auto",
    display: "flex",
    flexDirection: "column",
    gap: 22,
};

const footerStyle: CSSProperties = {
    display: "flex",
    justifyContent: "flex-end",
    gap: 8,
    padding: "12px 18px",
    borderTop: "1px solid #27272a",
};

const inputStyle: CSSProperties = {
    width: "100%",
    boxSizing: "border-box",
    padding: "8px 10px",
    borderRadius: 6,
    border: "1px solid #3f3f46",
    background: "#0c0c0e",
    color: "#fff",
    fontSize: 13,
    fontFamily: "inherit",
    outline: "none",
};

const errorStyle: CSSProperties = { fontSize: 11.5, color: "#f87171" };

const codeStyle: CSSProperties = {
    flex: 1,
    minWidth: 0,
    padding: "7px 10px",
    borderRadius: 6,
    background: "#0c0c0e",
    border: "1px solid #27272a",
    fontSize: 12,
    color: "#a5f3fc",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
};

const baseButton: CSSProperties = {
    padding: "8px 14px",
    borderRadius: 6,
    border: "none",
    color: "#fff",
    fontSize: 13,
    fontWeight: 600,
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
};
const primaryButtonStyle: CSSProperties = { ...baseButton, background: "#2563eb" };
const secondaryButtonStyle: CSSProperties = { ...baseButton, background: "#27272a" };
const iconButtonStyle: CSSProperties = { ...baseButton, background: "transparent", padding: 6, fontSize: 18 };