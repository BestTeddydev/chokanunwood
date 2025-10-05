import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';

export function withAuth(
  handler: (request: NextRequest, ...args: any[]) => Promise<NextResponse>,
  requiredRole?: 'admin'
) {
  return async (request: NextRequest, ...args: any[]) => {
    try {
      const token = request.headers.get('authorization')?.replace('Bearer ', '') ||
                   request.cookies.get('auth-token')?.value;

      if (!token) {
        return NextResponse.json(
          { error: 'กรุณาเข้าสู่ระบบ' },
          { status: 401 }
        );
      }

      const decoded = verifyToken(token);
      if (!decoded) {
        return NextResponse.json(
          { error: 'Token ไม่ถูกต้อง' },
          { status: 401 }
        );
      }

      if (requiredRole && decoded.role !== requiredRole) {
        return NextResponse.json(
          { error: 'ไม่มีสิทธิ์เข้าถึง' },
          { status: 403 }
        );
      }

      // เพิ่มข้อมูล user ใน request
      (request as any).user = decoded;
      
      return handler(request, ...args);
    } catch (error) {
      console.error('Auth middleware error:', error);
      return NextResponse.json(
        { error: 'เกิดข้อผิดพลาดในการตรวจสอบสิทธิ์' },
        { status: 500 }
      );
    }
  };
}

// สำหรับ API routes
export function withApiAuth(
  handler: (request: NextRequest, ...args: any[]) => Promise<NextResponse>,
  requiredRole?: 'admin'
) {
  return withAuth(handler, requiredRole);
}
