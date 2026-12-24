import { GlobalOutlined, MoonOutlined, SunOutlined } from "@ant-design/icons";
import { Button, Dropdown } from "antd";
import { languages, setPreferences, t, usePreferences } from "../../app/preferences";

export function Preferences() {
  const { language, dark } = usePreferences();
  const toggleLabel = t(dark ? "Chế độ sáng" : "Chế độ tối");
  return (
    <div className="bm-preferences">
      <Dropdown
        trigger={["click"]}
        menu={{
          selectable: true,
          selectedKeys: [language],
          items: Object.entries(languages).map(([key, label]) => ({
            key, label: <span lang={key}>{label}</span>,
          })),
          onClick: ({ key }) => setPreferences({ language: key as keyof typeof languages }),
        }}
      >
        <Button type="text" icon={<GlobalOutlined />} aria-label={t("Ngôn ngữ") + " · " + languages[language]}>
          {language.toUpperCase()}
        </Button>
      </Dropdown>
      <Button type="text" title={toggleLabel} aria-label={toggleLabel}
        icon={dark ? <SunOutlined /> : <MoonOutlined />}
        onClick={() => setPreferences({ dark: !dark })} />
    </div>
  );
}
