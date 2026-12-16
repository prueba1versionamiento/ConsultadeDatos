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
import { SharedModule } from '@cima/util/shared/shared.module';
import { CarouselModule } from 'primeng/carousel';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { TagModule } from 'primeng/tag';

@Component({
    selector: 'app-nota-credito-prosegur',
    templateUrl: 'notaCreditoProsegur.html',
    standalone: true,
    imports: [SharedModule, LovPersonasComponent, LovOperacionVistaComponent, CarouselModule, JasperModule, TagModule]
})
export class NotaCreditoProsegurComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovPersonasComponent, { static: false })
    private lovPersonas: LovPersonasComponent;

    @ViewChild(LovOperacionVistaComponent, { static: false })
    private lovOperacionVista: LovOperacionVistaComponent;

    @ViewChild('reporte', { static: false })
    public jasper: JasperComponent;

    @ViewChild('lavado', { static: false })
    public lavado: JasperComponent;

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
    public fechaTransferencia: Date;
    public cuentaNotaCredito = null;
    public sucursalNotaCredito = null;
    public lugarEmisionNotaCredito = null;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'AbstractDto', 'NOTACREDITO', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultarCatalogos();
        this.mcampos.fvalor = this.fechaactual;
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
        if (this.estaVacio(this.cuentaNotaCredito)) {
            this.mostrarMensajeError(`NÚMERO DE OPERACIÓN DÉBITO NO DEFINIDO EN TVISPARAMETROS PARA LA AGENCIA [${this.appService.dtoServicios.mradicacion.nsucursal}]`);
            return;
        }
        if (this.cuentaNotaCredito != this.rqMantenimiento.coperaciondebito) {
            this.mostrarMensajeError(`NÚMERO DE OPERACIÓN DÉBITO NO PERMITIDA PARA LA TRANSFERENCIAS, SE REQUIERE SELECCIONAR LA CUENTA 
                [${this.cuentaNotaCredito}] PARA LA AGENCIA [${this.appService.dtoServicios.mradicacion.nsucursal}]`);
            return;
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
        this.rqMantenimiento.documentofinal = this.rqMantenimiento.documentofinal.replace(/\s/g, '');
        if (this.estaVacio(this.rqMantenimiento.documentofinal)) {
            this.mostrarMensajeError('CAMPO NÚMERO DE DOCUMENTO NO DEBE ESTAR VACIO');
            return;
        }
        var comentario = '';
        if (!this.estaVacio(this.rqMantenimiento.comentario)) {
            comentario = ' - ' + this.rqMantenimiento.comentario.trim().replace(/\s+/gi, ' ');
        }
        this.rqMantenimiento.comentario = this.lugarEmisionNotaCredito + comentario;

        this.lmantenimiento = []; // Encerar Mantenimiento
        this.rqMantenimiento.documento = this.rqMantenimiento.coperacioncredito;
        if (!this.estaVacio(this.mcampos.fvalor)) {
            this.rqMantenimiento.fvalor = this.fechaToInteger(this.mcampos.fvalor);
        }
        this.crearDtoMantenimiento();
        super.grabar({ multiplecommit: false });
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

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
        if (resp.cod === 'OK') {
            this.mensaje = resp.mensaje;
        }
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();
        const filtroParametros = { 't.pk.codigo =': "'CUENTABANCO-AGENCIA-DETALLE'" };
        const consultaDatosNotaCredito = super.crearConsulta('TvisParametros', 'N', 't.pk', null, filtroParametros);
        this.addConsultaCatalogos('PARAMNOTACREDITO', consultaDatosNotaCredito, null, null);
        this.ejecutarConsultaCatalogos();
    }

    postQueryCatalogos(resp) {
        if (resp.PARAMNOTACREDITO) {
            var conceptosNotaCredito = resp.PARAMNOTACREDITO?.texto;
            this.cargarConceptos(conceptosNotaCredito);
        }
    }

    cargarConceptos(value) {
        var arrConceptosNotaCredito = value.split('|');
        const camposNotasCredito = arrConceptosNotaCredito.find(item => {
            const detalles = item.split(',');
            if (detalles[1] == this.appService.dtoServicios.mradicacion.csucursal) {
                return detalles;
            }
        });

        if (camposNotasCredito) {
            const detalles = camposNotasCredito.split(",");
            this.cuentaNotaCredito = detalles[0];
            this.sucursalNotaCredito = detalles[1];
            this.lugarEmisionNotaCredito = detalles[2];
        }
        //console.log(`Cuenta: ${this.cuentaNotaCredito}, Sucursal: ${this.sucursalNotaCredito}, Detalle: ${this.lugarEmisionNotaCredito}`);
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
            if (this.lovdebito) {
                this.mcampos.cpersonadebito = reg.registro.cpersona;
                this.mcampos.npersonadebito = reg.registro.nombre;
                this.lovOperacionVista.mfiltros.cpersona = this.mcampos.cpersonadebito;
                this.mostrarLovOperacionVistaDebito();
            } else {
                this.mcampos.cpersonacredito = reg.registro.cpersona;
                this.mcampos.npersonacredito = reg.registro.nombre;
                this.lovOperacionVista.mfiltros.cpersona = this.mcampos.cpersonacredito;
                this.mostrarLovOperacionVistaCredito();
            }
        }
    }

    /**Muestra lov de operaciones a la vista para creditos a cuenta. */
    mostrarLovOperacionVistaDebito(): void {
        this.fijarTipo(true);
        if (this.tran === 96) {
            this.mcampos.cpersonadebito = 0;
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
        this.lovOperacionVista.consultar();
        this.lovOperacionVista.showDialog();
    }

    mostrarLovOperacionVistaCredito(): void {
        this.fijarTipo(false);
        delete this.lovOperacionVista.mfiltros.csucursal;
        delete this.lovOperacionVista.mfiltros.cproducto;
        this.lovOperacionVista.mfiltrosesp.cmodulo = ' not in (5) or cproducto not in (3) or ctipoproducto not in (1) ';
        delete this.lovOperacionVista.mfiltros.cproducto;
        delete this.lovOperacionVista.mfiltrosesp.csucursal;
        if (this.mcampos.cpersonacredito === undefined) {
            this.mostrarMensajeInfo('SELECCIONE UN CLIENTE');
            return;
        }
        this.lovOperacionVista.mfiltros.cestatus = 'ACT';
        this.lovOperacionVista.mfiltros.cpersona = this.mcampos.cpersonacredito;
        this.lovOperacionVista.consultar();
        this.lovOperacionVista.showDialog();
    }

    /**Retorno de lov de operacion de vista. */
    fijarLovOperacionVistaSelec(reg: any): void {
        if (this.lovdebito) {
            this.mcampos.cmonedadebito = reg.registro.cmoneda;
            this.mcampos.cnombredebito = reg.registro.nombre;
            this.mcampos.coperacionvistadebito = reg.registro.coperacion;
            this.rqMantenimiento.cmonedadebito = reg.registro.cmoneda;
            this.rqMantenimiento.coperaciondebito = reg.registro.coperacion;
            this.mcampos.cpersona = reg.registro.mcampos.cpersona;
            this.validarOperacionDebito(reg.registro.coperacion);
            this.consultarFirmantes();
        } else {
            this.mcampos.cmonedacredito = reg.registro.cmoneda;
            this.mcampos.coperacionvistacredito = reg.registro.coperacion;
            this.rqMantenimiento.cmonedacredito = reg.registro.cmoneda;
            this.rqMantenimiento.coperacioncredito = reg.registro.coperacion;
        }
    }

    validarOperacionDebito(value: any) {
        if (this.estaVacio(this.cuentaNotaCredito)) {
            this.mostrarMensajeError(`NÚMERO DE OPERACIÓN DÉBITO NO DEFINIDO EN TVISPARAMETROS PARA LA AGENCIA [${this.appService.dtoServicios.mradicacion.nsucursal}]`);
            return;
        }
        if (this.cuentaNotaCredito != value) {
            this.mostrarMensajeError(`NÚMERO DE OPERACIÓN DÉBITO NO PERMITIDA PARA LA TRANSFERENCIAS, SE REQUIERE SELECCIONAR LA CUENTA 
                [${this.cuentaNotaCredito}] PARA LA AGENCIA [${this.appService.dtoServicios.mradicacion.nsucursal}]`);
            return;
        }
    }
}
