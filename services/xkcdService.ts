import { XkcdComic, ComicWithLikes } from '../model/xkcd';
import { promises as fs } from 'fs';
import path from 'path';

// 点赞数据存储文件路径
const LIKES_FILE_PATH = path.join(process.cwd(), 'app', 'likes.json');

/**
 * 获取指定编号的xkcd漫画
 * @param num 漫画编号，不提供则获取最新漫画
 */
export async function getComic(num?: number): Promise<XkcdComic> {
  const url = num 
    ? `https://xkcd.com/${num}/info.0.json`
    : 'https://xkcd.com/info.0.json';
  
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to fetch comic ${num || 'latest'}`);
    }
    return await response.json();
  } catch (error) {
    console.error('Error fetching comic:', error);
    throw error;
  }
}

/**
 * 获取带有点赞数的漫画数据
 */
export async function getComicWithLikes(num?: number): Promise<ComicWithLikes> {
  const comic = await getComic(num);
  const likes = await getLikesForComic(comic.num);
  return { ...comic, likes };
}

/**
 * 获取随机漫画
 */
export async function getRandomComic(): Promise<ComicWithLikes> {
  // 先获取最新漫画以知道最大编号
  const latestComic = await getComic();
  const maxNum = latestComic.num;
  
  // 生成1到maxNum之间的随机数
  const randomNum = Math.floor(Math.random() * maxNum) + 1;
  
  return getComicWithLikes(randomNum);
}

/**
 * 获取漫画的点赞数
 */
async function getLikesForComic(comicNum: number): Promise<number> {
  try {
    // 检查文件是否存在
    try {
      await fs.access(LIKES_FILE_PATH);
    } catch {
      // 文件不存在，返回0
      return 0;
    }
    
    const data = await fs.readFile(LIKES_FILE_PATH, 'utf8');
    const likesData = JSON.parse(data);
    return likesData[comicNum] || 0;
  } catch (error) {
    console.error('Error reading likes data:', error);
    return 0;
  }
}

/**
 * 为漫画点赞
 */
export async function likeComic(comicNum: number): Promise<number> {
  try {
    let likesData: Record<number, number> = {};
    
    // 尝试读取现有数据
    try {
      await fs.access(LIKES_FILE_PATH);
      const data = await fs.readFile(LIKES_FILE_PATH, 'utf8');
      likesData = JSON.parse(data);
    } catch {
      // 文件不存在，使用空对象
    }
    
    // 增加点赞数
    likesData[comicNum] = (likesData[comicNum] || 0) + 1;
    
    // 保存数据
    await fs.writeFile(LIKES_FILE_PATH, JSON.stringify(likesData, null, 2));
    
    return likesData[comicNum];
  } catch (error) {
    console.error('Error liking comic:', error);
    throw error;
  }
}

/**
 * 模拟使用Playwright从xkcd网站获取漫画数据
 * 注意：实际项目中需要配置Playwright环境
 */
export async function fetchComicWithPlaywright(comicNum?: number): Promise<XkcdComic> {
  // 由于实际环境可能没有配置Playwright，这里我们回退到使用API
  // 在实际部署环境中，可以使用Playwright进行更复杂的数据提取
  return getComic(comicNum);
}