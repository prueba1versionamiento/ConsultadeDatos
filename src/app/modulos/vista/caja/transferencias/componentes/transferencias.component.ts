import { Component, OnInit, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovPersonasComponent } from '../../../../personas/lov/personas/componentes/lov.personas.component';
import { LovOperacionVistaComponent } from '../../../lov/operacion/componentes/lov.operacionVista.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { environment } from 'src/environments/environment';
import { LovConceptoComponent } from '@cima/modulos/monetario/lov/concepto/componentes/lov.concepto.component';
import { ConfirmationService } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';
import { CarouselModule } from 'primeng/carousel';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { ConfirmDialogModule } from 'primeng/confirmdialog';

@Component({
    selector: 'app-transferencias',
    templateUrl: 'transferencias.html',
    providers: [ConfirmationService],
    standalone: true,
    imports: [SharedModule, LovPersonasComponent, LovOperacionVistaComponent, CarouselModule, JasperModule, LovConceptoComponent, ConfirmDialogModule]
})
export class TransferenciasComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovPersonasComponent, { static: false })
    private lovPersonas: LovPersonasComponent;


    @ViewChild(LovConceptoComponent, { static: false })
    private lovConcepto: LovConceptoComponent;


    @ViewChild(LovOperacionVistaComponent, { static: false })
    private lovOperacionVista: LovOperacionVistaComponent;

    @ViewChild('reporte', { static: false })
    public jasper: JasperComponent;

    @ViewChild('lavado', { static: false })
    public lavado: JasperComponent;

    @ViewChild('monto', { static: false })
    public monto: ElementRef;

    public lfirmantes = [];

    public condiciongironombre: string;

    public condiciongirocomentario: string;

    public mostrarDialogoCondicionesGiro = false;

    private lovdebito = true;

    private lovcredito = false;

    public mensaje = null;

    public controllavado = false;
    public montoAcumulado = 0;
    public imprimeLicitud = false;
    public licitudfondos = false;
    public confirmado: boolean = false;
    public mostrarReporte = false;
    public mostrarDialogoLicitud = false;
    public cerrarDialogoLicitud = false;
    private secuenciaDocumentoLicitud = null;

    constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService) {
        super(router, appService, 'AbstractDto', 'TRANSFERENCIA', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
    }

    ngAfterViewInit() {
    }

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
        this.rqConsulta.CODIGOCONSULTA = 'RUBROSTRANSACCION';
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.nombre', this.mfiltros, this.mfiltrosesp);
        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosConsulta();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        if (this.grabo) {
            return this.mostrarMensajeError("TRANSACCIÓN YA APLICADA");
        }

        if (this.rqMantenimiento.monto === undefined || this.rqMantenimiento.monto <= 0) {
            this.mostrarMensajeError('MONTO DE LA TRANSFERENCIA DEBE SER MAYOR A CERO');
            return;
        }
        if (this.rqMantenimiento.coperaciondebito === undefined) {
            this.mostrarMensajeError('NÚMERO DE OPERACIÓN DÉBITO REQUERIDA');
        }
        if (this.rqMantenimiento.coperacioncredito === undefined) {
            this.mostrarMensajeError('NÚMERO DE OPERACIÓN CRÉDITO REQUERIDA');
        }
        if (this.rqMantenimiento.coperaciondebito === this.rqMantenimiento.coperacioncredito) {
            this.mostrarMensajeError('TRANSFERENCIAS A LA MISMA OPERACIÓN NO PERMITIDA');
        }
        if (this.tran === 83 || this.tran === 85 || this.tran === 88) {
            this.rqMantenimiento.mismoduenio = true;
            this.eliminarEspaciosVacios(this.rqMantenimiento.documentofinal);
            if (this.estaVacio(this.rqMantenimiento.documentofinal)) {
                this.mostrarMensajeError('CAMPO NÚMERO DE DOCUMENTO NO DEBE ESTAR VACIO');
                return;
            }
        }
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.rqMantenimiento.documento = this.rqMantenimiento.coperacioncredito;
        if (!this.estaVacio(this.mcampos.fvalor)) {
            this.rqMantenimiento.fvalor = this.fechaToInteger(this.mcampos.fvalor);
        }
        this.crearDtoMantenimiento();
        if (this.controllavado) {
            if (!this.imprimeLicitud) {
                this.mostrarMensajeError("IMPRIMA LA LICITUD DE FONDOS PARA CONTINUAR");
                return;
            }
            if (!this.licitudfondos) {
                this.mostrarMensajeError("SELECCIONE EL CAMPO FORMULARIO LLENO");
                return;
            }
            this.rqMantenimiento.cpersona = this.mcampos.cpersonacredito
            this.rqMantenimiento.licitudfondos = this.licitudfondos;
            this.rqMantenimiento.valorefectivo = (this.tran != 85) ? (this.montoAcumulado).toString() : "0";
            this.rqMantenimiento.valorcheque = "0";
            this.rqMantenimiento.valortransferencia = (this.tran != 85) ? "0" : (this.montoAcumulado).toString();
            this.rqMantenimiento.tipotransaccion = 1;
            if (this.mcampos != null && this.mcampos.mismodepositante != null && !this.mcampos.mismodepositante) {
                this.rqMantenimiento.mismoduenio = false;
            } else {
                this.rqMantenimiento.mismoduenio = true;
            }
        }

        if (this.mod === 5 && this.tran === 83) {
            this.confirmar();
        } else {
            super.grabar({ multiplecommit: false });
        }
    }



    confirmar() {
        let mensaje = `SE SOLICITA SU CONFIRMACIÓN RESPECTO AL VALOR A ACREDITAR:<br><strong>$${this.rqMantenimiento.monto}</strong> ¿ES CORRECTO?`;
        this.confirmationService.confirm({
            message: mensaje,
            header: 'Confirmación',
            icon: 'pi pi-check-circle',
            accept: () => {
                super.grabar({ multiplecommit: false });
            },
            reject: () => {

            }
        });
    }


    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1, true);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    validaGrabar() {
        if (this.formFiltros.valid) {
            return super.validaGrabar();
        } else {
            this.mostrarMensajeError('CAMPOS REQUERIDOS');
            return false;
        }
    }

    eliminarEspaciosVacios(dato: string) {
        this.rqMantenimiento.documentofinal = dato.replace(/\s/g, '');
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
        if (resp.cod === 'OK') {
            this.mensaje = resp.mensaje;

            if (!this.estaVacio(resp.reportelicitud) && resp.reportelicitud
                && !this.estaVacio(resp.secuenciaDocumentoLicitud) && resp.secuenciaDocumentoLicitud) {
                this.secuenciaDocumentoLicitud = resp.secuenciaDocumentoLicitud;
                this.mostrarDialogoLicitud = true;
                this.mostrarReporte = true;
            }
        }
        ////CONTROL PARA REPORETE LICITUD

        if (!this.estaVacio(resp.controllavado) && resp.controllavado) {
            this.controllavado = resp.controllavado;
            this.montoAcumulado = resp.montoAcumulado;
            this.licitudfondos = resp.reportelicitud ?? false;
            this.imprimeLicitud = resp.reportelicitud ?? false;
        }
    }

    public consultarDatosOperacionDebito() {
        this.mcampos.npersonadebito = null;
        this.mcampos.cpersonadebito = null;
        this.mcampos.cmonedadebito = null;

        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = 'OPERACIONVISTACAJA';
        rqConsulta.coperacion = this.mcampos.coperacionvista;

        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API }).subscribe(
            resp => {
                this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                if (resp.cod !== 'OK') {
                    return;
                }
                if ((this.tran === 83 || this.tran === 88) && resp.OPERACION.cpersona !== 0) {
                    this.mostrarMensajeInfo('SELECCIONE UNA CUENTA NOSTRO');
                    return;
                }
                if (this.tran === 85 && resp.OPERACION.cpersona !== 0) {
                    this.mostrarMensajeInfo('SELECCIONE UNA CUENTA NOSTRO');
                    return;
                }
                this.mcampos.npersonadebito = resp.OPERACION.n_persona;
                this.mcampos.cpersonadebito = resp.OPERACION.cpersona;
                this.mcampos.cmonedadebito = resp.OPERACION.cmoneda;

                this.rqMantenimiento.cmonedadebito = resp.OPERACION.cmoneda;
                this.rqMantenimiento.coperaciondebito = this.mcampos.coperacionvista;
                this.consultarFirmantes();
            },
            error => {
                this.appService.dtoServicios.manejoError(this.tabid, error);
            });
    }

    public consultarDatosOperacionCredito() {
        this.mcampos.npersonadebito = null;
        this.mcampos.cpersonadebito = null;
        this.mcampos.cmonedadebito = null;

        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = 'OPERACIONVISTACAJA';
        rqConsulta.coperacion = this.mcampos.coperacionvista;

        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API }).subscribe(
            resp => {
                this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                if (resp.cod !== 'OK') {
                    return;
                }
                this.mcampos.npersonacredito = resp.OPERACION.n_persona;
                this.mcampos.cpersonacredito = resp.OPERACION.cpersona;
                this.mcampos.cmonedacredito = resp.OPERACION.cmoneda;

                this.rqMantenimiento.cmonedacredito = resp.OPERACION.cmoneda;
                this.rqMantenimiento.coperacioncredito = this.mcampos.coperacionvista;
            },
            error => {
                this.appService.dtoServicios.manejoError(this.tabid, error);
            });
    }

    public consultarFirmantes() {
        this.lfirmantes = [];
        this.condiciongironombre = '';
        this.condiciongirocomentario = '';

        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = 'CONDICIONES-GIRO-VISTA';
        rqConsulta.coperacion = this.mcampos.coperacionvistadebito;

        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API }).subscribe(
            resp => {
                this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                if (resp.cod !== 'OK') {
                    return;
                }
                this.lfirmantes = resp.LFIRMANTES;
                this.condiciongironombre = resp.cgnombre;
                this.condiciongirocomentario = resp.cgcomentario;
                this.consultarImagenes();
            },
            error => {
                this.appService.dtoServicios.manejoError(this.tabid, error);
            });
    }

    private fijarTipo(esdebito: boolean) {
        if (esdebito) {
            this.lovdebito = true;
            this.lovcredito = false;
        } else {
            this.lovdebito = false;
            this.lovcredito = true;
        }

    }

    /**Muestra lov de personas */
    mostrarLovPersonasDebito(): void {
        this.fijarTipo(true);
        this.lovPersonas.showDialog();
    }

    mostrarLovPersonasCredito(): void {
        this.fijarTipo(false);
        this.lovPersonas.showDialog();
    }

    /**Retorno de lov de personas. */
    fijarLovPersonasSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.identificacion = reg.registro.identificacion;
            if (this.lovdebito) {
                this.mcampos.cpersonadebito = reg.registro.cpersona;
                this.mcampos.npersonadebito = reg.registro.nombre;
                this.lovOperacionVista.mfiltros.cpersona = this.mcampos.cpersonadebito;
                this.mostrarLovOperacionVistaDebito();
                if (this.tran === 1015) {
                    this.fijarpersonacredito(reg);
                    this.mcampos.coperacionvistadebito = null;
                    this.mcampos.coperacionvistacredito = null;
                    this.rqMantenimiento.monto = 0;
                    this.rqMantenimiento.comentario = null;
                }
            } else {
                this.mcampos.cpersonacredito = reg.registro.cpersona;
                this.mcampos.npersonacredito = reg.registro.nombre;
                this.lovOperacionVista.mfiltros.cpersona = this.mcampos.cpersonacredito;
                this.mostrarLovOperacionVistaCredito();
            }
        }
    }

    fijarpersonacredito(reg: any) {
        this.mcampos.cpersonacredito = reg.registro.cpersona;
        this.mcampos.npersonacredito = reg.registro.nombre;
        this.lovOperacionVista.mfiltros.cpersona = this.mcampos.cpersonacredito;
    }

    /**Muestra lov de operaciones a la vista para creditos a cuenta. */
    mostrarLovOperacionVistaDebito(): void {
        this.fijarTipo(true);
        if (this.tran === 83) {
            this.mcampos.cpersonadebito = 0;
        }
        if (this.tran === 85) {
            this.mcampos.cpersonadebito = 0;
            // filtrar operaciones por sucursal
            //this.lovOperacionVista.mfiltros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
            // no cambiar esta cuenta 7483910 va para la coop Daquilema
            const suc = ' in(' + this.appService.dtoServicios.mradicacion.csucursal + ') or t.pk = \'7483910\'';
            const coperacion = ' or t.pk in (select i.pk.numerocuenta from TcajBancoCuentas i where i.mostrarentodassucursales = 1)'
            this.lovOperacionVista.mfiltrosesp.csucursal = suc + coperacion;
        }
        if (this.mcampos.cpersonadebito === undefined) {
            this.mostrarMensajeInfo('SELECCIONE UN CLIENTE');
            return;
        }
        this.lovOperacionVista.mfiltros.cestatus = 'ACT';
        this.lovOperacionVista.mfiltros.cpersona = this.mcampos.cpersonadebito;
        if (this.tran === 49) {
            this.lovOperacionVista.rqConsulta.permitedebitoscreditos = '1';
        }
        if (this.tran === 1003) {
            this.lovOperacionVista.rqConsulta.permitecertificadosaportacion = '1';
        }
        if (this.tran === 1015) {
            this.lovOperacionVista.rqConsulta.permitecuentasacumulacion = '1';
        }

        this.lovOperacionVista.consultar();
        this.lovOperacionVista.showDialog();
    }

    mostrarLovOperacionVistaCredito(): void {
        this.fijarTipo(false);
        if (this.tran === 88) {
            this.mcampos.cpersonacredito = 0;
        }
        if (this.tran === 85 || this.tran === 83 || this.tran === 88) {
            if (this.tran === 85)
                delete this.lovOperacionVista.mfiltros.csucursal;
            delete this.lovOperacionVista.mfiltros.cproducto;
            this.lovOperacionVista.mfiltrosesp.cmodulo = ' not in (5) or cproducto not in (3) or ctipoproducto not in (1) ';
        }
        if (this.tran === 85) {
            delete this.lovOperacionVista.mfiltros.cproducto;
            //delete this.lovOperacionVista.mfiltros.csucursal;
            delete this.lovOperacionVista.mfiltrosesp.csucursal;
        }
        if (this.mcampos.cpersonacredito === undefined) {
            this.mostrarMensajeInfo('SELECCIONE UN CLIENTE');
            return;
        }
        this.lovOperacionVista.mfiltros.cestatus = 'ACT';
        this.lovOperacionVista.mfiltros.cpersona = this.mcampos.cpersonacredito;
        if (this.tran === 49) {
            this.lovOperacionVista.rqConsulta.permitedebitoscreditos = '1';
        }
        if (this.tran === 1003) {
            this.lovOperacionVista.rqConsulta.permitecertificadosaportacion = null;
        }
        if (this.tran === 1015) {
            this.lovOperacionVista.rqConsulta.permitecuentasacumulacion = '0';
            this.lovOperacionVista.rqConsulta.permitecertificadosaportacion = '0';
        }
        this.lovOperacionVista.consultar();
        this.lovOperacionVista.showDialog();
    }


    /**Retorno de lov de operacion de vista. */
    fijarLovOperacionVistaSelec(reg: any): void {
        if (this.lovdebito) {
            this.mcampos.cmonedadebito = reg.registro.cmoneda;
            this.mcampos.coperacionvistadebito = reg.registro.coperacion;
            this.rqMantenimiento.cmonedadebito = reg.registro.cmoneda;
            this.rqMantenimiento.coperaciondebito = reg.registro.coperacion;
            this.mcampos.cpersona = reg.registro.mcampos.cpersona;
            this.consultarFirmantes();
        } else {
            this.mcampos.cmonedacredito = reg.registro.cmoneda;
            this.mcampos.coperacionvistacredito = reg.registro.coperacion;
            this.rqMantenimiento.cmonedacredito = reg.registro.cmoneda;
            this.rqMantenimiento.coperacioncredito = reg.registro.coperacion;
            this.monto.nativeElement.focus();
        }

    }

    consultarImagenes() {
        this.encerarConsultaImagenes();
        this.marchivosngstr = [];

        this.addConsultaImagen('cfotoduenio', this.mcampos.cpersona);

        for (const i in this.lfirmantes) {
            if (this.lfirmantes.hasOwnProperty(i)) {
                const item = this.lfirmantes[i];
                this.addConsultaImagen('cfoto' + item.cpersona, item.cpersona);
                this.addConsultaImagen('cfirma' + item.cpersona, item.cpersona);
            }
        }
        this.ejecutarConsultaImagenes();
    }

    public descargarReporte(): void {
        this.jasper.nombreReporteJasper = '5/transf_interna_indv.jasper';
        this.jasper.nombreArchivo = 'REPORTE-TRANSFERECIAS_INTERNAS';

        this.jasper.parametros.nreporte = this.titulo;
        this.jasper.parametros.mensaje = this.mensaje;
        this.jasper.parametros.debito = 1;
        this.jasper.generaReporteCore();
    }

    descargarReporteLavado(): void {
        this.lavado.nombreReporteJasper = '5/licitud_fondos_v3.jasper';
        this.lavado.nombreArchivo = 'LICITUD_FONDOS-' + this.mcampos.identificacion;

        // Agregar parametros
        this.lavado.parametros.coperacion = this.mcampos.coperacionvistacredito;
        this.lavado.parametros.ccompania = this.appService.dtoServicios.mradicacion.ccompania.toString();
        this.lavado.parametros.cusuario = this.appService.dtoServicios.mradicacion.cusuario;
        this.lavado.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal.toString();

        this.lavado.parametros.origenFondos = this.rqMantenimiento.origen
        this.lavado.parametros.destinoFondos = this.rqMantenimiento.destino
        this.lavado.parametros.efectivo = (this.tran != 85) ? (this.montoAcumulado).toString() : "0";
        this.lavado.parametros.cheque = "0";
        this.lavado.parametros.transferencia = (this.tran != 85) ? "0" : (this.montoAcumulado).toString();
        this.lavado.parametros.secdocumento = this.secuenciaDocumentoLicitud;
        this.lavado.parametros.identipersonatran = '';
        this.lavado.parametros.nombrepersonatran = '';
        this.imprimeLicitud = true;
        this.mostrarDialogoLicitud = false;
        this.lavado.generaReporteCore();
    }

    habilitarEdicionCOperacion(): Boolean {
        return this.grabo || this.tran === 83 || this.tran === 85 || this.tran === 88;
    }

    /** Muestra lov de personas */
    mostrarLovConcepto(): void {
        this.lovConcepto.consultar();
        this.lovConcepto.showDialog();
    }


    /** Retorno de lov de personas. */
    fijarLovConceptoSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cconcepto = reg.registro.cconcepto;
            this.mcampos.nconcepto = reg.registro.nombre;
            this.rqMantenimiento.cconcepto = reg.registro.cconcepto;
        }
    }
}
