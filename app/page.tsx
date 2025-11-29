import { getDoors } from '@/lib/doorService';
import { getContent } from '@/lib/contentService';
import AppWrapper from '@/components/AppWrapper';

export default function Home() {
  const doors = getDoors();
  const content = getContent();

  return (
    <AppWrapper doors={doors} content={content} />
  );
}
