import {
    Component,
    OnInit,
    Output,
    EventEmitter,
    ViewChild,
    Input,
    AfterViewInit,
} from "@angular/core";
import { Router } from "@angular/router";
import { Consulta } from "@cima/libreria/servicios/cima-lib-dto.component";
import { BaseComponent } from "@cima/libreria/util/componentes/base.component";
import { NgForm } from "@angular/forms";
import { LovPersonasComponent } from "../../../../personas/lov/personas/componentes/lov.personas.component";
import { environment } from "src/environments/environment";
import { AppService } from "@cima/libreria/servicios/cima-lib-app.service";
import { AlertService } from "@cima/libreria/servicios/cima-lib-alert.service";
import { SharedModule } from "@cima/util/shared/shared.module";

@Component({
    selector: "app-lov-operacion-tarjeta",
    templateUrl: "lov.operacionTarjeta.html",
    standalone: true,
    imports: [SharedModule, LovPersonasComponent]
})
export class LovOperacionTarjetaComponent
    extends BaseComponent
    implements OnInit, AfterViewInit {
    @ViewChild("formFiltros", { static: true }) formFiltros: NgForm;

    @Input()
    componentePadre: BaseComponent;

    @ViewChild("lovper", { static: false })
    public lovPersonas: LovPersonasComponent;

    @Output() eventoOperTarjeta = new EventEmitter();
    displayLov = false;

    /**Habilita o deshabilita la busqueda por numero de cuenta */
    public mostrarDialogo = true;

    public buscarporNumeroCuenta = true;

    /**true, muestra datos de operacion y persona, false la pagina que utiliza el lov presenta los campos. */
    public mostrardatos = true;

    constructor(
        router: Router,
        appService: AppService,
        public alertService: AlertService
    ) {
        super(
            router,
            appService,
            "TtcrOperacion",
            "LOVOPERACIONTARJETA",
            false,
            true
        );
    }

    ngOnInit() {
        super.initLov(this.formFiltros);
        this.componentehijo = this;
        // En los lov va 0 para no grabar log de transaccion.
        this.rqConsulta.grabarlog = "0";
    }

    ngAfterViewInit(): void {
        if (this.buscarporNumeroCuenta) {
            this.mfiltrosesp.numerocuenta = "is not null";
        }
    }

    consultar() {
        if (this.tran === 602) {
            this.mfiltros.cestatus = "CAN";
        }
        if (this.mod === 5 && this.tran === 28) {
            this.mfiltros.cestatus = "ESO";
        }
        if (this.mod === 4 && (this.tran === 30 || this.tran === 31)) {
            this.mfiltros.cestatus = "ESO";
        }
        this.rqConsulta.CODIGOCONSULTA = "LOVOPERACIONTARJETA";
        this.crearDtoConsulta();
        const consulta: Consulta = this.getConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        const consulta = super.crearConsulta(
            this.entityBean,
            "Y",
            "t.pk",
            this.mfiltros,
            this.mfiltrosesp,
            this.mfiltrosigual
        );
        consulta.setCantidad(15);
        this.addConsulta(consulta);
        return consulta;
    }

    public getConsulta(): Consulta {
        const consulta = super.getConsulta(this.alias);
        consulta.addFiltroCondicion("pk", this.mfiltros.pk, "=");
        return consulta;
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }

    private fijarFiltrosConsulta() { }

    seleccionaRegistro(evento: any) {
        this.eventoOperTarjeta.emit({ registro: evento.data });
        if (this.buscarporNumeroCuenta) {
            this.mcampos.numerocuenta = evento.data.numerocuenta;
        } else {
            this.mcampos.coperaciontesoreria = evento.data.coperacion;
        }
        this.mcampos.cmoneda = evento.data.cmoneda;
        this.mcampos.cpersona = evento.data.cpersona;
        this.mcampos.npersona = evento.data.npersona;
        this.mcampos.identificacion = evento.data.identificacion;
        // para oculatar el dialogo.
        this.displayLov = false;

        // mensajes de alerta.
        if (!this.estaVacio(evento.data.alertacliente)) {
            this.alertService.mostrarAlerta(
                this.construirComentarios(evento.data.alertacliente),
                true
            );
        }
    }

    showDialogPersona() {
        this.lovPersonas.displayLov = true;
    }

    /**Retorno de lov de emisor. */
    fijarLovPersonaSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cpersona = reg.registro.cpersona;
            this.mcampos.npersona = reg.registro.nombre;
            this.mcampos.identificacion = reg.registro.identificacion;

            this.mfiltros.cpersona = reg.registro.cpersona;
            this.consultar();
            this.showDialog();
        }
    }

    showDialog() {
        this.displayLov = true;
    }

    /**Muestra lov de operaciones de tarjeta. */
    mostrarLovOperacionPlazo(): void {
        super.limpiarMensajes();
        if (this.mostrarDialogo) {
            this.showDialogPersona();
        } else {
            this.displayLov = true;
        }
    }

    public consultarDatosOperacionTarjeta() {
        super.limpiarMensajes();
        this.mcampos.nombre = null;
        this.mcampos.cpersona = null;
        this.mcampos.cmoneda = null;

        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = "CONSULTAOPERACIONTARJETA";
        if (this.buscarporNumeroCuenta) {
            rqConsulta.numerocuenta = this.mcampos.numerocuenta;
        } else {
            rqConsulta.coperacion = this.mcampos.coperaciontesoreria;
        }
        rqConsulta.grabarlog = "0";
        rqConsulta.cestatus = this.estaVacio(this.mfiltros.cestatus)
            ? ""
            : this.mfiltros.cestatus;
        this.appService.dtoServicios
            .ejecutarConsultaRest(rqConsulta, {
                tabindex: this.tabindex,
                baseurl: environment.ZIMA_CORE_API,
            })
            .subscribe(
                (resp) => {
                    this.appService.dtoServicios.msgs = [];
                    this.appService.dtoServicios.llenarMensaje(
                        this.tabid,
                        resp,
                        { muestraexito: false }
                    ); // solo presenta errores.
                    if (resp.cod !== "OK") {
                        return;
                    }

                    if (resp.OPERACION.length == 0) {
                        return this.mostrarMensajeError(
                            "OPERACION NO ENCONTRADA"
                        );
                    }

                    if (this.buscarporNumeroCuenta) {
                        resp.OPERACION[0].numerocuenta =
                            this.mcampos.numerocuenta;
                    } else {
                        resp.OPERACION[0].coperacion =
                            this.mcampos.coperaciontesoreria;
                    }
                    this.mcampos.cmoneda = resp.OPERACION[0].cmoneda;
                    resp.OPERACION[0].n_test = this.registro.cusuarioejecutivo;

                    this.mcampos.npersona = resp.OPERACION[0].n_persona;
                    this.mcampos.cpersona = resp.OPERACION[0].cpersona;
                    this.mcampos.identificacion =
                        resp.OPERACION[0].identificacion;
                    this.mcampos.tipoidentificacion =
                        resp.OPERACION[0].tipoidentificacion;

                    this.componentePadre.manejarDatosLovOperacionPlazo(resp);
                    if (!this.estaVacio(resp.OPERACION[0].alertacliente)) {
                        this.alertService.mostrarAlerta(
                            this.construirComentarios(
                                resp.OPERACION[0].alertacliente
                            ),
                            true
                        );
                    }
                },
                (error) => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                }
            );
    }

    construirComentarios(lcomentarios) {
        let mensaje = "";
        if (this.estaVacio(lcomentarios)) {
            return mensaje;
        }
        for (const msg of lcomentarios) {
            mensaje = mensaje + '<div class="card">' + msg + "</div>";
        }
        return mensaje;
    }
}
