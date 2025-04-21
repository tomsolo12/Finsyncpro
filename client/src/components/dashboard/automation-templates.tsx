import { Button } from "@/components/ui/button";
import { LucideIcon } from "lucide-react";

interface Template {
  id: string;
  name: string;
  description: string;
  usedBy: number;
  iconPath: string;
  users: { image: string }[];
}

interface AutomationTemplatesProps {
  templates: Template[];
  onTemplateSelect: (templateId: string) => void;
  onExploreGallery: () => void;
}

export default function AutomationTemplates({
  templates,
  onTemplateSelect,
  onExploreGallery,
}: AutomationTemplatesProps) {
  const getTemplateIcon = (iconPath: string) => {
    return (
      <div className="bg-accent bg-opacity-10 p-2 rounded-md">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-5 w-5 text-accent"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d={iconPath}
          />
        </svg>
      </div>
    );
  };

  return (
    <div className="bg-white rounded-xl shadow-card p-6">
      <h2 className="text-lg font-semibold text-primary mb-4">Popular Templates</h2>

      {templates.map((template, index) => (
        <div
          key={template.id}
          className={`border border-gray-100 rounded-lg p-4 ${
            index < templates.length - 1 ? "mb-4" : ""
          } hover:border-accent hover:shadow-sm transition duration-150`}
        >
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-medium text-secondary">{template.name}</h3>
              <p className="text-sm text-gray-500 mt-1">{template.description}</p>
            </div>
            {getTemplateIcon(template.iconPath)}
          </div>
          <div className="mt-3 flex items-center justify-between">
            <div className="flex items-center">
              <span className="text-xs text-gray-500">
                Used by {template.usedBy} teams
              </span>
              <div className="ml-3 flex -space-x-2">
                {template.users.map((user, idx) => (
                  <img
                    key={idx}
                    className="w-5 h-5 rounded-full border border-white"
                    src={user.image}
                    alt=""
                  />
                ))}
              </div>
            </div>
            <Button
              variant="link"
              className="text-accent text-sm p-0"
              onClick={() => onTemplateSelect(template.id)}
            >
              Use
            </Button>
          </div>
        </div>
      ))}

      <Button
        variant="outline"
        className="mt-4 w-full border-accent text-accent hover:bg-accent hover:text-white"
        onClick={onExploreGallery}
      >
        Explore Template Gallery
      </Button>
    </div>
  );
}
