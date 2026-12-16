import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from "@angular/router";
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { environment } from 'src/environments/environment';
import { NgForm } from '@angular/forms';
import { PrimeNG } from 'primeng/config';
import { SharedModule } from '@cima/util/shared/shared.module';
import { ToggleButtonModule } from 'primeng/togglebutton';

@Component({
    selector: 'app-solicitud-retiro',
    templateUrl: 'envio-solicitud-retiro.html',
    standalone: true,
    imports: [SharedModule, ToggleButtonModule]
})
export class EnvioSolicitudRetiroComponent extends BaseComponent implements OnInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;
    totalregistro: number = 0;
    totaldefectoreg: number = 1000;
    totalpagination: number = 0;

    ccatalogotiporetiro: number = 9200;
    fechainicio: any = '';
    fechafin: any = '';


    constructor(router: Router, appService: AppService, private primengConfig: PrimeNG) {
        super(router, appService, 'TperSolicitudRetiro', 'SOLICITUDRETIRO', true, true);
        this.componentehijo = this;
    }

    ngOnInit(): void {
        //Called after the constructor, initializing input properties, and the first call to ngOnChanges.
        //Add 'implements OnInit' to the class.
        super.init(this.formFiltros, this.route);
        this.primengConfig.ripple.set(true);
        this.getMinDate();

    }
    getMinDate(): Date {
        const currentDate = new Date();
        const currentDay = currentDate.getDate();
        const currentMonth = currentDate.getMonth();
        const currentYear = currentDate.getFullYear();

        if (currentDay <= 15) { // si 
            this.fechainicio = new Date(currentYear, currentMonth, 1)
            this.fechafin = new Date(currentYear, currentMonth, 15)
            return this.fechafin;
        }
        if (currentDay > 15) { // si 
            this.fechainicio = new Date(currentYear, currentMonth, 16)
            this.fechafin = new Date(currentYear, currentMonth + 1, 1)
            return this.fechafin;
        }


    }

    consultar() {
        this.encerarConsulta();
        this.crearDtoConsulta();
        super.consultar();
    }

    actualizar(): void {
        super.actualizar();
    }

    private fijarFiltrosConsulta() {
        this.mfiltrosigual.ctiporetiroccatalogo = this.ccatalogotiporetiro;
        this.mfiltrosigual.cestatussolicitud = 'ING';
        this.mfiltros.ctiporetirocdetalle = '1';
        const finicio = this.fechaToInteger(this.mcampos.finicio as Date);
        const ffin = this.fechaToInteger(this.mcampos.ffin as Date);
        this.mfiltrosesp.fsolicitud = `between ${finicio} and ${ffin}`;
        this.mfiltrosigual.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
        this.mfiltrosigual.cagencia = this.appService.dtoServicios.mradicacion.cagencia;
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        let consulta!: Consulta;
        consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.csolicitud', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TvisOperacion', 'pk', 'noperacion', 't.cpersona = i.cpersona and i.pk = t.operacion');
        consulta.addSubquery('TvisOperacion', 'cestatus', 'cestadocuenta', 't.cpersona = i.cpersona and t.operacion = i.pk');
        consulta.addSubquery('TperPersonaDetalle', 'nombre', 'nombre', 't.cpersona = i.pk.cpersona');
        consulta.addSubquery('TperPersonaDetalle', 'identificacion', 'peridentificacion', 't.cpersona = i.pk.cpersona');
        consulta.addSubquery('TgenSucursal', 'nombre', 'nagenciasolicitud', 't.csucursal = i.pk.csucursal');
        consulta.cantidad = this.totaldefectoreg;
        if (consulta.pagina == 0) {
            this.totalpagination = consulta.cantidad;
        }
        this.addConsulta(consulta);
        return consulta;
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
        this.limpiarMensajes();
        this.paginacionConsulta();
        this.enviarTodasSolicitudes();
    }

    onCambioFechaFin() {
        this.consultar();
    }

    ejecutarPersonalizado(rq: any) {
        this.appService.dtoServicios.ejecutarConsultaRest(rq, { tabindex: this.tabindex, loading: true, baseurl: environment.ZIMA_CORE_API }).subscribe(resp => {
            this.enproceso = false;
            if (this.componentehijo.postQuery) {
                try {
                    this.componentehijo.postQuery(resp);
                }
                catch (e) {
                    console.log(e);
                }
            }
            this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { limpiamsg: this.limpiamsgprevios, muestraexito: false }); // solo presenta errores.
            this.respuestacore = resp;
            this.consulto = true;
        }, error => {
            this.appService.dtoServicios.manejoError(this.tabid, error);
            this.enproceso = false;
            this.consulto = false;
        });
    }

    queryLeft() {
        const rqConsulta = this.getRequestConsulta('A');
        const rq: Consulta = rqConsulta[this.alias];
        if (rq.pagina !== 0) {
            this.totalpagination -= this.totaldefectoreg;
        } else {
            this.totalpagination = this.totaldefectoreg;
        }
        this.ejecutarPersonalizado(rqConsulta);
    }
    queryRight() {
        const rqConsulta = this.getRequestConsulta('S');
        const rq: Consulta = rqConsulta[this.alias];
        if (rq.pagina !== 0) {
            this.totalpagination += this.totaldefectoreg;
        }
        this.ejecutarPersonalizado(rqConsulta);
    }

    paginacionConsulta() {
        const lsize: number = this.lregistros.length;
        if (lsize == 0) {
            this.totalregistro = lsize;
        } else if (lsize < this.totaldefectoreg) {
            let resultante: number = this.totaldefectoreg - lsize;
            this.totalregistro = this.totalpagination - resultante;
        } else {
            this.totalregistro = this.totalpagination;
        }
    }

    selectRegistro(registro: any) {
        super.selectRegistro(registro);
    }

    /**
     * Metodo que permite la actualizacion del estado de solicitud
     * @param reg 
     * @param enviar 
     */
    cambiarEstadoRegistro(reg: any, enviar: boolean) {
        this.selectRegistro(reg);
        this.actualizar();
        this.registro.mdatos.isEnviar = enviar; // Actualiza isEnvia
        this.registro.cestatussolicitud = enviar ? 'ENV' : 'ING'; // Actualiza el estado

    }

    enviarTodasSolicitudes() {
        this.lregistros.forEach(element => {
            element.mdatos.isEnviar = true;
            element.cestatussolicitud = 'ENV';
        });
    }

    grabar() {
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.contadorSolicitudEnviadas();
        this.crearDtoMantenimiento();
        setTimeout(() => {
            super.grabar();
        }, 2330);
        setTimeout(() => {
            this.lregistros = []
            this.onCambioFechaFin();
        }, 2330);

    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
        this.consultar();
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    validaGrabar() {
        return super.validaGrabar();
    }

    contadorSolicitudEnviadas() {
        const lreg: any[] = this.lregistros;
        const lsolenviada = lreg.filter(reg => reg.mdatos.isEnviar);
        if (lsolenviada.length == 0) {
            this.mostrarMensajeError("NO SE HA SELECCIONADO REGISTROS A PROCESAR");
            return;
        } else {
            this.mostrarMensajeInfo(`SE ENVIA ${lsolenviada.length}  SOLICITUDES....`);
        }
    }
}