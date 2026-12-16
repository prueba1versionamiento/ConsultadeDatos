import { JasperComponent } from "@cima/util/componentes/jasper/componentes/jasper.component";
import { Component, OnInit, AfterViewInit, ViewChild } from "@angular/core";
import { Router } from "@angular/router";
import { NgForm } from "@angular/forms";
import { AppService } from "@cima/libreria/servicios/cima-lib-app.service";
import { Consulta } from "@cima/libreria/servicios/cima-lib-dto.component";
import { BaseComponent } from "@cima/libreria/util/componentes/base.component";
import { LovPersonasComponent } from "../../../../personas/lov/personas/componentes/lov.personas.component";
import { LovOperacionVistaComponent } from "../../../lov/operacion/componentes/lov.operacionVista.component";
import { LovConceptoComponent } from "../../../../monetario/lov/concepto/componentes/lov.concepto.component";
import { SelectItem } from "primeng/api";
import { environment } from "src/environments/environment";
import { SharedModule } from "@cima/util/shared/shared.module";
import { JasperModule } from "@cima/util/componentes/jasper/jasper.module";

@Component({
    selector: "app-nota-credito",
    templateUrl: "notaCredito.html",
    standalone: true,
    imports: [SharedModule, LovPersonasComponent, LovOperacionVistaComponent, LovConceptoComponent, JasperModule]
})
export class NotaCreditoComponent
    extends BaseComponent
    implements OnInit, AfterViewInit {
    @ViewChild("formFiltros", { static: true }) formFiltros: NgForm;

    @ViewChild("reporte", { static: false })
    public jasper: JasperComponent;

    @ViewChild(LovPersonasComponent, { static: false })
    private lovPersonas: LovPersonasComponent;

    @ViewChild(LovOperacionVistaComponent, { static: false })
    private lovOperacionVista: LovOperacionVistaComponent;

    @ViewChild(LovConceptoComponent, { static: false })
    private lovConcepto: LovConceptoComponent;

    @ViewChild("lavado", { static: false })
    public lavado: JasperComponent;
    public afectasucursaloperacion = true; // false genera intersucursales
    public controllavado = false;
    public licitudfondos = false;
    public total = 0;
    public mensaje = null;
    public lsucursales: SelectItem[] = [{ label: "...", value: null }];
    public valoracumulado = 0;

    listaConceptoAgencia = "";
    habilitarsucursal = false;

    constructor(router: Router, appService: AppService) {
        super(router, appService, "DtoRubro", "RUBROS", false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultarCatalogos();
    }

    ngAfterViewInit() { }

    crearNuevo() {
        super.crearNuevo();
        this.registro.optlock = 0;
    }

    actualizar() {
        super.actualizar();
    }

    eliminar() {
        super.eliminar();
    }

    cancelar() {
        super.cancelar();
    }

    public selectRegistro(registro: any) {
        super.selectRegistro(registro);
    }

    // Inicia CONSULTA *********************
    consultar() {
        this.rqConsulta.CODIGOCONSULTA = "RUBROSTRANSACCION";
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(
            this.entityBean,
            "Y",
            "t.nombre",
            this.mfiltros,
            this.mfiltrosesp
        );
        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() { }

    validaFiltrosConsulta(): boolean {
        return true;
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {

        if (resp.cod == "OK") {
            if (resp.SERVICIOSRUBROS != undefined)
                this.listaConceptoAgencia = resp.SERVICIOSRUBROS.texto;

            if (resp.RUBROS != undefined) {
                super.postQueryEntityBean(resp);
                this.validarRubroAgencia(this.mcampos.cconcepto);
            }
        }

    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        if (this.total <= 0) {
            this.mostrarMensajeError("EL MONTO DEBE SER MAYOR A CERO");
            return;
        }
        if (this.estaVacio(this.rqMantenimiento.documento)) {
            this.mostrarMensajeError("NÚMERO DE DOCUMENTO REQUERIDO");
            return;
        }
        if (
            this.estaVacio(this.rqMantenimiento.comentario) &&
            this.estaVacio(this.mcampos.cconcepto)
        ) {
            this.mostrarMensajeError("COMENTARIO O CONCEPTO REQUERIDO");
            return;
        }
        this.lmantenimiento = []; // Encerar Mantenimiento

        this.rqMantenimiento.monto = this.total;
        this.rqMantenimiento.montointersucursal = this.total;
        this.crearDtoMantenimiento();
        if (this.controllavado) {
            this.rqMantenimiento.licitudfondos = this.licitudfondos;
            this.rqMantenimiento.valorefectivo = (
                this.total + this.valoracumulado
            ).toString();
            this.rqMantenimiento.valorcheque = "0";
            this.rqMantenimiento.tipotransaccion = 1;
            this.rqMantenimiento.cpersona = this.mcampos.cpersona;
            this.rqMantenimiento.mismoduenio = true;
            this.rqMantenimiento.observacionlicitud =
                "Concepto de credito: " +
                this.mcampos.cconcepto +
                "|" +
                this.mcampos.nconcepto +
                ", Documento: " +
                this.rqMantenimiento.documento +
                ", Comentario: " +
                this.rqMantenimiento.comentario;
        }
        super.grabar({ multiplecommit: false });
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1, true);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
        if (resp.cod === "OK") {
            this.mensaje = resp.mensaje;
        }
        if (!this.estaVacio(resp.controllavado) && resp.controllavado) {
            this.controllavado = resp.controllavado;
            if (typeof resp.montoAcumulado != "undefined") {
                this.valoracumulado = resp.montoAcumulado - this.total;
            }
        }
    }

    public consultarDatosOperacion() {
        this.mcampos.npersona = null;
        this.mcampos.cpersona = null;
        this.mcampos.cmoneda = null;

        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = "OPERACIONVISTACAJA";
        rqConsulta.coperacion = this.mcampos.coperacionvista;

        this.appService.dtoServicios
            .ejecutarConsultaRest(rqConsulta, {
                tabindex: this.tabindex,
                baseurl: environment.ZIMA_CORE_API,
            })
            .subscribe(
                (resp) => {
                    this.appService.dtoServicios.llenarMensaje(
                        this.tabid,
                        resp,
                        { muestraexito: false }
                    ); // solo presenta errores.
                    if (resp.cod !== "OK") {
                        return;
                    }
                    this.mcampos.npersona = resp.OPERACION.n_persona;
                    this.mcampos.cpersona = resp.OPERACION.cpersona;
                    this.mcampos.identificacion = resp.OPERACION.identificacion;
                    this.mcampos.cmoneda = resp.OPERACION.cmoneda;

                    this.rqMantenimiento.cmoneda = resp.OPERACION.cmoneda;
                    this.rqMantenimiento.coperacion =
                        this.mcampos.coperacionvista;
                },
                (error) => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                }
            );
    }

    /**Muestra lov de personas */
    mostrarLovPersonas(): void {
        this.lovPersonas.showDialog();
    }

    /**Retorno de lov de personas. */
    fijarLovPersonasSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cpersona = reg.registro.cpersona;
            this.mcampos.npersona = reg.registro.nombre;
            this.mcampos.identificacion = reg.registro.identificacion;
            this.lovOperacionVista.mfiltrosesp.cestatus = "in ('ACT', 'APR')";
            this.lovOperacionVista.mfiltros.cpersona = this.mcampos.cpersona;
            if (this.tran === 51) {
                this.lovOperacionVista.mfiltrosesp.cmodulo = ' not in (5) or cproducto not in (3) or ctipoproducto not in (1) ';
            }
            this.lovOperacionVista.consultar();
            this.lovOperacionVista.showDialog();
        }
    }

    /**Muestra lov de operaciones a la vista para creditos a cuenta. */
    mostrarLovOperacionVista(): void {
        if (this.mcampos.cpersona === undefined) {
            this.mostrarMensajeInfo("SELECCIONE UN CLIENTE");
            return;
        }
        this.lovOperacionVista.mfiltros.cestatus = "ACT";
        this.lovOperacionVista.mfiltros.cpersona = this.mcampos.cpersona;
        this.lovOperacionVista.showDialog();
    }

    /**Retorno de lov de operacion de vista. */
    fijarLovOperacionVistaSelec(reg: any): void {
        this.mcampos.cmoneda = reg.registro.cmoneda;
        this.mcampos.coperacionvista = reg.registro.coperacion;

        this.rqMantenimiento.cmoneda = reg.registro.cmoneda;
        this.rqMantenimiento.coperacion = reg.registro.coperacion;
    }

    /**Muestra lov de personas */
    mostrarLovConcepto(): void {
        this.lovConcepto.showDialog();
    }

    /**Retorno de lov de personas. */
    fijarLovConceptoSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cconcepto = reg.registro.cconcepto;
            this.mcampos.nconcepto = reg.registro.nombre;
            this.mfiltros.cconcepto = reg.registro.cconcepto;
            this.rqConsulta.cconcepto = reg.registro.cconcepto;
            this.rqMantenimiento.cconcepto = reg.registro.cconcepto;
            this.consultar();
        }
    }

    public sumaTotal() {
        this.total = 0;
        for (const i in this.lregistros) {
            if (this.lregistros.hasOwnProperty(i)) {
                const item = this.lregistros[i];
                if (item !== undefined && !isNaN(item.monto)) {
                    this.total += parseFloat(item.monto);
                }
            }
        }
        this.total = parseFloat(this.total.toFixed(2));
    }

    public descargarReporte(): void {
        this.jasper.nombreReporteJasper = "5/notacreditodebito_indv.jasper";
        this.jasper.nombreArchivo = "REPORTE-NOTA-CREDITO-INDIVIDUAL";

        this.jasper.parametros.nreporte = this.titulo;
        this.jasper.parametros.mensaje = this.mensaje;
        this.jasper.parametros.debito = 0;
        this.jasper.generaReporteCore();
    }

    descargarReporteLavado(): void {
        this.lavado.nombreReporteJasper = "5/licitud_fondos.jasper";
        this.lavado.nombreArchivo =
            "LICITUD_FONDOS_" + this.mfiltros.coperacion;

        // Agregar parametros
        this.lavado.parametros.coperacion = this.mcampos.coperacionvista;
        this.lavado.parametros.cmoneda = this.mcampos.cmoneda;
        this.lavado.parametros.efectivo = (
            this.total + this.valoracumulado
        ).toString();
        this.lavado.parametros.cheque = "0";
        this.lavado.parametros.mismodepositante = this.estaVacio(
            this.mcampos.mismodepositante
        )
            ? false
            : this.mcampos.mismodepositante;

        this.lavado.parametros.tipoidentificaciontitular =
            this.mcampos.tipoidentificacion;
        this.lavado.parametros.identificaciontitular =
            this.mcampos.identificacion;
        this.lavado.parametros.npersonatitular = this.mcampos.npersona;

        this.lavado.parametros.tipoidentificaciontercero =
            this.rqMantenimiento.tipoidentipersonatran;
        this.lavado.parametros.identificaciontercero =
            this.rqMantenimiento.identipersonatran;
        this.lavado.parametros.npersonatercero =
            this.rqMantenimiento.nombrepersonatran;

        this.lavado.generaReporteCore();
    }

    public refresaSucursal() {
        let csucursalfectar = this.validarRubroAgencia(this.mcampos.cconcepto);
        if (csucursalfectar == 0) {
            if (this.afectasucursaloperacion) {
                this.rqMantenimiento.csucursalregistro = null;
            } else {
                this.rqMantenimiento.csucursalregistro = this.lsucursales[0].value;
            }
        }
    }
    consultarCatalogos(): void {
        this.encerarConsultaCatalogos();

        const consultaSucursal = super.crearConsulta(
            "TgenSucursal",
            "Y",
            "t.nombre",
            {},
            {}
        );
        consultaSucursal.cantidad = 50;
        this.addConsultaCatalogos(
            "SUCURSAL",
            consultaSucursal,
            this.lsucursales,
            this.llenarSucursal,
            "pk.csucursal",
            this.componentehijo,
            false
        );

        const mfiltroparametros = {
            't.pk.codigo =': "'CCONCEPTO-SERVICIO-SUCURSAL'"
        };
        const consultaParametro = super.crearConsulta('TvisParametros', 'N', 't.pk', null, mfiltroparametros);
        this.addConsultaPorAlias('SERVICIOSRUBROS', consultaParametro);

        this.ejecutarConsultaCatalogos();
        super.consultar();
    }

    public llenarSucursal(
        pLista: any,
        pListaResp,
        campopk,
        agregaRegistroVacio = false,
        componente = null
    ): any {
        componente.llenaListaCatalogo(
            pLista,
            pListaResp,
            "pk.csucursal",
            agregaRegistroVacio,
            componente
        );
    }

    public validarRubroAgencia(cconcepto) {
        let csucursalafectar = 0;
        this.habilitarsucursal = false;
        let listaConceptos = this.listaConceptoAgencia.split(";");
        listaConceptos.forEach(conceptosucursal => {
            let arrayConceptoSucursal = conceptosucursal.split("-");
            if (arrayConceptoSucursal[0] == cconcepto) {
                csucursalafectar = parseInt(arrayConceptoSucursal[1]);
                this.afectasucursaloperacion = false;
                this.rqMantenimiento.csucursalregistro = csucursalafectar;
            }
        });
        if (csucursalafectar > 0) {
            this.mostrarMensajeInfo("EL CONCEPTO SELECCIONADO UNICAMENTE SE PUEDE AFECTAR A LA SUCURSAL " + this.obtenerNombresucursal(csucursalafectar))
            this.habilitarsucursal = true;
        }

        return csucursalafectar;
    }

    private obtenerNombresucursal(csucursal: number): string {
        let nombresucursal = "";
        this.lsucursales.forEach(sucursal => {
            if (sucursal.value == csucursal) {
                nombresucursal = sucursal.label;
            }
        });
        return nombresucursal;
    }

    habilitarEdicionCOperacion(): Boolean {
        return this.grabo || this.tran === 51;
    }
}
