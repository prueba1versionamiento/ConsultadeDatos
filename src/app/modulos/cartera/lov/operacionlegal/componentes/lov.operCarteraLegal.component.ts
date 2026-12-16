import {
    Component,
    OnInit,
    Output,
    EventEmitter,
    ViewChild,
    Input,
} from "@angular/core";
import { Router } from "@angular/router";
import { AlertService } from "@cima/libreria/servicios/cima-lib-alert.service";
import { AppService } from "@cima/libreria/servicios/cima-lib-app.service";
import { Consulta } from "@cima/libreria/servicios/cima-lib-dto.component";
import { BaseComponent } from "@cima/libreria/util/componentes/base.component";
import { NgForm } from "@angular/forms";
import { SelectItem } from "primeng/api";
import { LovPersonasComponent } from "@cima/modulos/personas/lov/personas/componentes/lov.personas.component";
import { environment } from "src/environments/environment";

@Component({
    selector: "app-lov-oper-cartera-legal",
    templateUrl: "lovOperCarteraLegal.html",
    standalone: false
})
export class LovOperCarteraLegalComponent extends BaseComponent implements OnInit {
    @Input()
    componentePadre: BaseComponent;

    @Input()
    isDisableCoperacion = false;

    @Output()
    eventoConsultaDatosOper = new EventEmitter();

    @ViewChild(LovPersonasComponent, { static: false })
    public lovPersonas: LovPersonasComponent;

    @ViewChild("formFiltros", { static: true }) formFiltros: NgForm;

    /**Habilita o deshabilita la busqueda por numero de cuenta */
    public buscarporcuenta = true;

    /**true, muestra datos de operacion y persona, false la pagina que utiliza el lov presenta los campos. */
    public mostrardatos = true;

    @Output() eventoOperCartera = new EventEmitter();
    displayLov = false;

    public lmodulo: SelectItem[] = [{ label: "...", value: null }];

    constructor(
        router: Router,
        appService: AppService,
        public alertService: AlertService
    ) {
        super(
            router,
            appService,
            "TcarOperacion",
            "LOVOPERACIONCARTERALEGAL",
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

    consultar() {
        this.rqConsulta.CODIGOCONSULTA = "LOVOPERACIONCARTERALEGAL";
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
        const registro = evento.data;
        registro.mcampos = this.mcampos;
        this.mcampos.cmoneda = registro.cmoneda;
        this.mcampos.coperacioncartera = registro.coperacion;
        this.eventoOperCartera.emit({ registro });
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

    showDialogPersona() {
        this.lovPersonas.displayLov = true;
    }

    showDialog() {
        if (
            this.estaVacio(this.mfiltros.cpersona) &&
            this.estaVacio(this.mfiltrosigual.cpersona)
        ) {
            super.mostrarMensajeError("PROPIETARIO DE LA OPERACIÓN REQUERIDO");
            return;
        }
        this.displayLov = true;
    }

    /**Muestra lov de personas */
    mostrarLovPersonas(): void {
        super.limpiarMensajes();
        this.lovPersonas.showDialog();
    }

    /**Retorno de lov de personas. */
    fijarLovPersonasSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cfotoduenio = null;
            this.mcampos.cfirmaduenio = null;
            this.mcampos.cpersona = reg.registro.cpersona;
            this.mcampos.npersona = reg.registro.nombre;
            this.mcampos.tipoidentificacion = reg.registro.tipoidentificacion;
            this.mcampos.identificacion = reg.registro.identificacion;
            this.mcampos.cfotoduenio = reg.registro.cfoto;
            this.mcampos.cfirmaduenio = reg.registro.cfirma;
            this.mcampos.tipopersona = reg.registro.tp;

            this.mfiltros.cpersona = this.mcampos.cpersona;
            this.consultar();
            this.showDialog();
        }
    }

    /**Muestra lov de operaciones de cartera. */
    mostrarLovOperacionCartera(): void {
        super.limpiarMensajes();
        this.componentePadre.mostrarLovOperacionCartera();
        this.showDialogPersona();
    }

    public consultarDatosOperacionCartera() {
        super.limpiarMensajes();
        this.mcampos.nombre = null;
        this.mcampos.cpersona = null;
        this.mcampos.cmoneda = null;

        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = "CONSULTAOPERACIONCARTERALEGAL";
        rqConsulta.coperacion = this.mcampos.coperacioncartera;
        rqConsulta.grabarlog = "0";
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
                    resp.OPERACION[0].coperacion =
                        this.mcampos.coperacioncartera;
                    this.mcampos.npersona = resp.OPERACION[0].n_persona;
                    this.mcampos.cpersona = resp.OPERACION[0].cpersona;
                    this.mcampos.cmoneda = resp.OPERACION[0].cmoneda;
                    this.mcampos.identificacion =
                        resp.OPERACION[0].identificacion;

                    this.componentePadre.manejarDatosLovOperacionCartera(resp);

                    this.eventoConsultaDatosOper.emit({ resp });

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
}
