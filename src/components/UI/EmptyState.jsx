import { FileText, Search, Users } from "lucide-react";

const EmptyState = ({
  message = "Tidak ada data",
  description,
  icon = "file",
  action,
}) => {
  const icons = {
    file: FileText,
    search: Search,
    users: Users,
  };

  const Icon = icons[icon];

  return (
    <div className="text-center py-12">
      <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
        <Icon className="w-8 h-8 text-gray-400" />
      </div>
      <h3 className="text-lg font-medium text-gray-900 mb-2">{message}</h3>
      {description && (
        <p className="text-sm text-gray-500 mb-6">{description}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
};

export default EmptyState;
