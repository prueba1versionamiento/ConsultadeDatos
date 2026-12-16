import { HuellaPersonaDto } from '@cima/modulos/biometria/huella/util/validadorhuella/componentes/huellaPersona.dto';
import { ConfirmationService } from 'primeng/api';
import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovOperVistaComponent } from '@cima/modulos/vista/lov/oper/componentes/lov.operVista.component';
import { JasperComponent } from '../../../../../util/componentes/jasper/componentes/jasper.component';
import { EnrolaHuellaComponent } from '@cima/modulos/biometria/huella/util/enrolahuella/componentes/enrolaHuella.component';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { EnrolaHuellaModule } from '@cima/modulos/biometria/huella/util/enrolahuella/enrolaHuella.module';

@Component({
    selector: 'app-activar-huella',
    templateUrl: 'activarHuella.html',
    standalone: true,
    imports: [SharedModule, LovOperVistaComponent, JasperModule, EnrolaHuellaModule]
})
export class ActivarHuellaComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild(LovOperVistaComponent, { static: false })
    private lovOperacionVista: LovOperVistaComponent;

    @ViewChild(EnrolaHuellaComponent, { static: true })
    private enrolaHuella: EnrolaHuellaComponent;

    @ViewChild('actdatos', { static: false })
    public actdatos: JasperComponent;

    lfirmantes: any[];

    constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService) {
        super(router, appService, 'ABSTRACT', 'ACTIVAR', false);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init();

        this.enrolaHuella.onHuellaValidadaListener.subscribe(event => {
            if (event.exito) {
                this.rqMantenimiento.habilitarhuella = true;
                this.enrolaHuella.activarHuellaAntesGrabar(this.componentehijo);
            }
        });
    }

    ngAfterViewInit() {
    }

    actualizar() {
        super.actualizar();
    }

    consultar() {
    }

    public postQuery(resp: any) {
    }

    grabar(): void {
        if (this.estaVacio(this.rqMantenimiento.coperacion)) {
            this.mostrarMensajeError('NÚMERO DE CUENTA (OPERACIÓN) REQUERIDA');
            return;
        }

        this.lmantenimiento = []; // Encerar Mantenimiento
        this.crearDtoMantenimiento();
        super.grabar();
    }

    desabilitarLibreta() {
        this.confirmationService.confirm({
            message: 'Está seguro que desea desahilitar la libreta? \n !Esta acción no podrá reversarse!',
            header: 'Confirmación',
            acceptLabel: 'Sí',
            rejectLabel: 'No',
            acceptIcon: 'pi pi-check',
            rejectIcon: 'pi pi-times',
            accept: () => {
                this.rqMantenimiento.desabilitarlibreta = true;
                this.grabar();
            }
        });
    }

    habilitarHuella() {
        this.enrolaHuella.enrolarHuellaDigital();
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1, true);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);

        if (resp.cod == 'OK') {
            if (this.rqMantenimiento.desabilitarlibreta) {
                this.rqMantenimiento.desabilitarlibreta = false;
                this.mcampos.manejalibreta = false;
                this.lovOperacionVista.mcampos.manejalibreta = false;
            }

            if (this.rqMantenimiento.habilitarhuella) {
                this.rqMantenimiento.habilitarhuella = false;
                this.mcampos.manejahuella = true;
                this.lovOperacionVista.mcampos.manejahuella = true;
            }
        }
    }

    /**
     * La consulta se ejecuta en lov de operaciones vista.
     */
    public manejarDatosLovOperacionVista(resp: any) {
        if (resp.cod !== 'OK') {
            return;
        }
        this.mcampos.npersona = resp.OPERACION.n_persona;
        this.mcampos.cmoneda = resp.OPERACION.cmoneda;
        this.rqMantenimiento.cmoneda = resp.OPERACION.cmoneda;
        this.rqMantenimiento.cpersona = resp.OPERACION.cpersona;
        this.rqMantenimiento.coperacion = resp.OPERACION.coperacionvista;
        this.mcampos.tipopersona = resp.OPERACION.tp;
        this.mcampos.identificacion = resp.OPERACION.identificacion;
        this.mcampos.manejalibreta = resp.OPERACION.manejalibreta;
        this.mcampos.manejahuella = resp.OPERACION.manejahuella;

        this.consultarFirmantes();
        this.consultar();
    }

    /**Muestra lov de operaciones */
    mostrarLovOperacionVista(): void {
        this.lovOperacionVista.mfiltros.cestatus = 'ACT';
        this.lovOperacionVista.showDialogPersona();
    }

    /**Retorno de lov de operacion de vista. */
    fijarLovOperacionVistaSelec(reg: any): void {
        this.rqMantenimiento.cmoneda = reg.registro.cmoneda;
        this.rqMantenimiento.cpersona = reg.registro.cpersona;
        this.rqMantenimiento.coperacion = reg.registro.coperacion;
        this.mcampos.tipopersona = reg.registro.mcampos.tipopersona;
        this.mcampos.identificacion = reg.registro.mcampos.identificacion;

        this.mcampos.manejalibreta = reg.registro.manejalibreta;
        this.mcampos.manejahuella = reg.registro.manejahuella;

        this.consultarFirmantes();
        this.consultar();
    }

    public consultarFirmantes() {
        this.lfirmantes = [];

        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = 'CONDICIONES-GIRO-VISTA';
        rqConsulta.coperacion = this.rqMantenimiento.coperacion;

        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe(
                resp => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    if (resp.cod !== 'OK') {
                        return;
                    }
                    this.lfirmantes = resp.LFIRMANTES;

                    this.enrolaHuella.lpersonas = [];
                    this.lfirmantes.forEach((item, index) => {
                        let huelladto = new HuellaPersonaDto();
                        huelladto.cpersona = item.cpersona;
                        huelladto.identificacion = item.identificacion;
                        huelladto.nombre = item.nombre;
                        huelladto.crelacionfirma = item.relacion;
                        huelladto.titulo = `Firmante: ${index + 1}`;
                        this.enrolaHuella.lpersonas.push(huelladto);
                    });
                },
                error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                });
    }

    descargarReporteActDatos(): void {

        if (this.mcampos.tipopersona == 'N') {
            this.actdatos.nombreReporteJasper = '3/actualiza_datos_persona_natural.jasper';
            this.actdatos.nombreArchivo = 'ACTUALIZACION_DATOS_NATURAL_' + this.mcampos.cpersona;
        } else {
            this.actdatos.nombreReporteJasper = '3/actualiza_datos_persona_juridica.jasper';
            this.actdatos.nombreArchivo = 'ACTUALIZACION_DATOS_JURIDICA_' + this.mcampos.cpersona;
        }

        // Agregar parametros
        this.actdatos.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
        this.actdatos.parametros.cagencia = this.appService.dtoServicios.mradicacion.cagencia;
        this.actdatos.parametros.identificacion = this.mcampos.identificacion;
        this.actdatos.parametros.coperacion = this.rqMantenimiento.coperacion;
        this.actdatos.parametros.tran = this.tran;
        this.actdatos.parametros.cpersona = this.mcampos.cpersona;

        this.actdatos.generaReporteCore();
    }
}
