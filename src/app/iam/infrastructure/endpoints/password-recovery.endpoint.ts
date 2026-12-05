import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ErrorHandlingEnabledBaseType } from '../../../shared/infrastructure/error-handling-enabled-base-type';
import { RequestPasswordResetCommand } from '../../domain/model/commands/request-password-reset.command';
import { ResetPasswordCommand } from '../../domain/model/commands/reset-password.command';
import { PasswordRecoveryAssembler } from '../assemblers/password-recovery.assembler';

const passwordRecoveryApiEndpointUrl = `${environment.platformProviderApiBaseUrl}${environment.platformProviderPasswordRecoveryEndpointPath}`;

/**
 * Encapsulates IAM password recovery HTTP operations.
 *
 * @remarks
 * It extends {@link ErrorHandlingEnabledBaseType} like the other endpoints, but HTTP errors reach the
 * store untouched: the store needs the HTTP status (401, 403, 404, 409) to show the right message.
 */
export class PasswordRecoveryApiEndpoint extends ErrorHandlingEnabledBaseType {
  /**
   * Creates an instance of PasswordRecoveryApiEndpoint.
   * @param http - The HttpClient for making HTTP requests.
   * @param assembler - The assembler for converting commands into requests.
   */
  constructor(
    private http: HttpClient,
    private assembler: PasswordRecoveryAssembler,
  ) {
    super();
  }

  /**
   * Asks the platform to email a recovery link.
   * @param command - Command with the email of the account.
   * @returns Completion stream.
   */
  requestReset = (command: RequestPasswordResetCommand): Observable<void> =>
    this.http.post<void>(
      `${passwordRecoveryApiEndpointUrl}/requests`,
      this.assembler.toRecoveryRequestFromCommand(command),
    );

  /**
   * Sets a new password with the token of the recovery link.
   * @param command - Command with the token and the new password.
   * @returns Completion stream.
   */
  reset = (command: ResetPasswordCommand): Observable<void> =>
    this.http.post<void>(
      `${passwordRecoveryApiEndpointUrl}/resets`,
      this.assembler.toResetRequestFromCommand(command),
    );
}
