import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/ts database.service'
import { OkPacket, RowDataPacket } from 'mysql2';

@Injectable()
export class PositionsService {
  constructor(private db: DatabaseService) {}

  private pool() {
    return this.db.getPool();
  }

  /** CREATE POSITION (FIXED) */
  async createPosition(
    // Note: These arguments use the controller's DTO naming convention
    position_code: string,
    position_name: string,
    user_id: number,
  ) {
    if (!position_code?.trim())
      throw new Error('Position code is required.');
    if (!position_name?.trim())
      throw new Error('Position name is required.');

    // CRITICAL FIX: Clean SQL string AND include the rogue 'id' column
    // The values passed are: position_code, position_name, user_id, user_id (for rogue 'id')
    const [result] = await this.pool().execute<OkPacket>(
      `INSERT INTO positions (positions_code, positions_name, user_id, id) VALUES (?, ?, ?, ?)`,
      [
          position_code.trim(), 
          position_name.trim(), 
          user_id,          // Value for the intended 'user_id' column
          user_id           // Value for the unexpected, NOT NULL 'id' column
      ],
    );

    return {
      positions_id: result.insertId,
      positions_code: position_code, // Using DTO names for response consistency
      positions_name: position_name, // Using DTO names for response consistency
      user_id,
    };
  }

  /** GET ALL POSITIONS (FIXED: Clean SQL and Aliasing) */
  async getAll() {
    const [rows] = await this.pool().execute<RowDataPacket[]>(
      `SELECT positions_id, positions_code, positions_name, user_id AS userId, created_at, updated_at FROM positions`
    );
    return rows;
  }

  /** FIND ONE BY ID (FIXED: Clean SQL and Aliasing) */
  async findById(positions_id: number) {
    const [rows] = await this.pool().execute<RowDataPacket[]>(
      `SELECT positions_id, positions_code, positions_name, user_id AS userId, created_at, updated_at FROM positions WHERE positions_id = ?`,
      [positions_id]
    );

    if (!rows.length)
      throw new NotFoundException(`Position with ID ${positions_id} not found`);

    return rows[0];
  }

  /** UPDATE POSITION (FIXED: Clean SQL and Renamed arguments for clarity) */
  async updatePosition(
    positions_id: number,
    partial: { position_code?: string; position_name?: string }, // Use DTO names
  ) {
    const fields: string[] = [];
    const values: any[] = [];

    if (partial.position_code) {
      fields.push('positions_code = ?'); // Use DB column name for SQL
      values.push(partial.position_code.trim());
    }
    if (partial.position_name) {
      fields.push('positions_name = ?'); // Use DB column name for SQL
      values.push(partial.position_name.trim());
    }

    if (!fields.length)
      return this.findById(positions_id);

    values.push(positions_id);

    await this.pool().execute<OkPacket>(
      `UPDATE positions SET ${fields.join(', ')} WHERE positions_id = ?`,
      values
    );

    return this.findById(positions_id);
  }

  /** DELETE POSITION (FIXED: Clean SQL) */
  async deletePosition(positions_id: number) {
    const [result] = await this.pool().execute<OkPacket>(
      `DELETE FROM positions WHERE positions_id = ?`,
      [positions_id]
    );

    if (result.affectedRows === 0)
      throw new NotFoundException(`Position with ID ${positions_id} not found`);

    return { message: `Position with ID ${positions_id} deleted successfully` };
  }
}