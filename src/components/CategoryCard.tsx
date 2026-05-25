import Link from 'next/link';
import { Card } from '@/components/ui/card';
import { Trees, TreeDeciduous, Layers, Box, CircleDot, Slice } from 'lucide-react';

const categoryIcons: Record<string, React.ElementType> = {
  'Hardwood': TreeDeciduous,
  'Softwood': Trees,
  'Plywood': Layers,
  'MDF': Box,
  'Logs': CircleDot,
  'Veneer': Slice,
};

interface CategoryCardProps {
  name: string;
  iconKey?: string;
  href: string;
}

export function CategoryCard({ name, iconKey, href }: CategoryCardProps) {
  const Icon = categoryIcons[iconKey || name] || Trees;

  return (
    <Link href={href} className="block stagger-item">
      <Card className="p-6 hover:shadow-timber-lg hover:border-[#C8843A] transition-all duration-300 cursor-pointer border-[#E5D9C8] bg-white group">
        <div className="flex flex-col items-center text-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#C8843A]/10 to-[#E8B87A]/10 flex items-center justify-center group-hover:from-[#C8843A]/20 group-hover:to-[#E8B87A]/20 transition-all duration-300">
            <Icon className="h-7 w-7 text-[#C8843A] group-hover:scale-110 transition-transform duration-300" />
          </div>
          <h3 className="font-display font-semibold text-[#1C0F05] group-hover:text-[#3B1F0A] transition-colors duration-200">{name}</h3>
        </div>
      </Card>
    </Link>
  );
}
