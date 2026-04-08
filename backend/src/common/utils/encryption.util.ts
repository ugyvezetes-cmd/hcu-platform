import * as crypto from 'crypto';

export class EncryptionUtil {
  private static readonly ALGORITHM = 'aes-256-gcm';
  private static readonly SALT_LENGTH = 16;
  private static readonly TAG_LENGTH = 16;
  private static readonly IV_LENGTH = 12;

  static encrypt(text: string, secretKey: string): string {
    const salt = crypto.randomBytes(this.SALT_LENGTH);
    const iv = crypto.randomBytes(this.IV_LENGTH);

    const key = crypto.pbkdf2Sync(secretKey, salt, 100000, 32, 'sha256');
    const cipher = crypto.createCipheriv(this.ALGORITHM, key, iv);

    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');

    const tag = cipher.getAuthTag();

    return Buffer.concat([salt, iv, tag, Buffer.from(encrypted, 'hex')])
      .toString('base64');
  }

  static decrypt(encryptedText: string, secretKey: string): string {
    const data = Buffer.from(encryptedText, 'base64');

    const salt = data.slice(0, this.SALT_LENGTH);
    const iv = data.slice(
      this.SALT_LENGTH,
      this.SALT_LENGTH + this.IV_LENGTH,
    );
    const tag = data.slice(
      this.SALT_LENGTH + this.IV_LENGTH,
      this.SALT_LENGTH + this.IV_LENGTH + this.TAG_LENGTH,
    );
    const encryptedData = data.slice(
      this.SALT_LENGTH + this.IV_LENGTH + this.TAG_LENGTH,
    );

    const key = crypto.pbkdf2Sync(secretKey, salt, 100000, 32, 'sha256');
    const decipher = crypto.createDecipheriv(this.ALGORITHM, key, iv);
    decipher.setAuthTag(tag);

    let decrypted = decipher.update(encryptedData);
    decrypted = Buffer.concat([decrypted, decipher.final()]);

    return decrypted.toString('utf8');
  }

  static hash(text: string): string {
    return crypto.createHash('sha256').update(text).digest('hex');
  }

  static hashWithSalt(text: string, salt?: string): string {
    const hashSalt = salt || crypto.randomBytes(16).toString('hex');
    const hash = crypto
      .pbkdf2Sync(text, hashSalt, 100000, 32, 'sha256')
      .toString('hex');
    return `${hashSalt}:${hash}`;
  }

  static verifyHash(text: string, hash: string): boolean {
    const [salt, storedHash] = hash.split(':');
    const computedHash = crypto
      .pbkdf2Sync(text, salt, 100000, 32, 'sha256')
      .toString('hex');
    return computedHash === storedHash;
  }

  static generateRandomToken(length: number = 32): string {
    return crypto.randomBytes(length).toString('hex');
  }
}
