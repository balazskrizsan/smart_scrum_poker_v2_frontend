import {
    Component,
    OnDestroy,
    OnInit
}                              from '@angular/core';
import {Title}                 from "@angular/platform-browser";
import {Forms}                 from '../forms';
import {
    FormArray,
    FormGroup,
    ReactiveFormsModule
}                              from "@angular/forms";
import {RxStompService}        from "../../commons/services/rx-stomp-service";
import {SocketDestination}     from "../../commons/enums/socket-destination";
import {IStartResponse}        from "../interfaces/i-start-response";
import {RouterNavigateService} from "../service/router-navigate-service";
import {ISubscriptionListener} from "../interfaces/i-subscription-listener";
import {IConfigListResponse}   from "../interfaces/i-config-list-response";
import {IStoryPointConfig}     from "../interfaces/i-story-point-config";
import {CommonModule}          from "@angular/common";
import {RouterModule}          from "@angular/router";
import {LoggingService}        from "../../../services/logging.service";
import {LoggingGroup}          from "../../../services/enums/logging-group";
import {UrlService}            from "../../commons/services/url-service";

@Component(
  {
      templateUrl: '../views/create-edit.html',
      standalone:  true,
      imports:     [CommonModule, ReactiveFormsModule, RouterModule],
      styleUrls:   [],
      providers:   [Forms, RouterNavigateService],
  }
)
export class CreateActionComponent implements OnDestroy, OnInit
{
    public pageTitle = 'Create Poker - Smart Scrum Poker';
    protected form: FormGroup;
    private log = new LoggingService().setGroups(LoggingGroup.POKER)
    private createPokerListener: ISubscriptionListener<IStartResponse>;
    private configListListener: ISubscriptionListener<IConfigListResponse>;
    protected storyPointConfigs: IStoryPointConfig[] = [];
    protected urlService = UrlService;
    private hasSubmit = false;

    public constructor(
      protected forms: Forms,
      private rxStompService: RxStompService,
      private routerNavigateService: RouterNavigateService,
      private titleService: Title
    )
    {
        this.form = this.forms.createCruForm();

        this.createPokerListener = this.rxStompService
          .getSubscription<IStartResponse>('/user/queue/reply', SocketDestination.RECEIVE_POKER_START);
        this.createPokerListener.$subscription = this.createPokerListener.observable.subscribe(
          (body) =>
            this.routerNavigateService.navigateToPoker(body.data.poker.publicId)
        );

        this.configListListener = this.rxStompService
          .getSubscription<IConfigListResponse>('/user/queue/reply', SocketDestination.RECEIVE_POKER_CONFIG_LIST);
        this.configListListener.$subscription = this.configListListener.observable.subscribe(
          (body) => this.storyPointConfigs = body.data.configs
        );

        this.rxStompService.publish(SocketDestination.SEND_POKER_CONFIG_LIST, {});
    }

    ngOnInit(): void
    {
        this.titleService.setTitle(this.pageTitle);
        // @todo: redirect if not logged in
        this.addTicketNameField();
    }

    ngOnDestroy(): void
    {
        this.rxStompService.unsubscribe(this.createPokerListener);
        this.rxStompService.unsubscribe(this.configListListener);
    }

    get ticketNames(): FormArray
    {
        return this.form.get("ticketNames") as FormArray
    }

    addTicketNameField()
    {
        this.ticketNames.push(this.forms.newTicketName())
    }

    public hasValidationError(fieldName: string): boolean
    {
        const field = this.forms.getField(fieldName);

        return field.invalid && (field.touched || this.hasSubmit);
    }

    public hasArrayValidationError(fieldName: string, index: number): boolean
    {
        const field = this.forms.getArrayField(fieldName).at(index);

        return field.invalid && (field.touched || this.hasSubmit);
    }

    onSubmit()
    {
        this.hasSubmit = true;
        if (this.form.valid)
        {
            this.log.info("Creating poker", this.form.getRawValue());

            this.rxStompService.publish(
              SocketDestination.RECEIVE_POKER_START,
              {
                  sprintTitle:      this.forms.getField("name").getRawValue(),
                  ticketNames:      this.form.getRawValue().ticketNames.flatMap(tn => tn.name),
                  storyPointConfig: this.form.getRawValue().storyPointConfigId,
              }
            );
        }
    }
}
