import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ErrorHandlingEnabledBaseType } from '../../../shared/infrastructure/error-handling-enabled-base-type';
import { SignInCommand } from '../../domain/model/commands/sign-in.command';
import { SignInAssembler } from '../assemblers/sign-in.assembler';
import { SignInResource, SignInResponse } from '../responses/sign-in.response';

const signInApiEndpointUrl = `${environment.platformProviderApiBaseUrl}${environment.platformProviderSignInEndpointPath}`;

/**
 * Encapsulates IAM sign-in HTTP operations.
 *
 * @remarks
 * It extends {@link ErrorHandlingEnabledBaseType} like the other endpoints, but HTTP errors reach the
 * store untouched: the store needs the HTTP status (401, 403, 404, 409) to show the right message.
 */
export class SignInApiEndpoint extends ErrorHandlingEnabledBaseType {
  /**
   * Creates an instance of SignInApiEndpoint.
   * @param http - The HttpClient for making HTTP requests.
   * @param assembler - The assembler for converting between commands, requests, and responses.
   */
  constructor(
    private http: HttpClient,
    private assembler: SignInAssembler,
  ) {
    super();
  }

  /**
   * Authenticates a user with the remote IAM endpoint.
   * @param signInCommand - Command containing email and password.
   * @returns Stream with the authenticated user resource and access token.
   */
  signIn = (signInCommand: SignInCommand): Observable<SignInResource> => {
    const signInRequest = this.assembler.toRequestFromCommand(signInCommand);
    return this.http
      .post<SignInResponse>(signInApiEndpointUrl, signInRequest)
      .pipe(map((response) => this.assembler.toResourceFromResponse(response)));
  };
}
