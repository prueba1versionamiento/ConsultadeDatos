import { Component, OnInit, AfterViewInit, ViewChild, Output, EventEmitter } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';
const PRINCIPAL = 'PRI';
const CODEUDOR = 'COD';

@Component({
    selector: 'app-cuestionario-seg-desgravamen',
    templateUrl: 'cuestionarioSegDesgravamen.html',
    styles: [`    
    .dialog-responsive {
        max-width: 90vw !important;
    }
    
    @media (min-width: 768px) {
        .dialog-responsive {
            max-width: 60vw !important;
        }
    }
  `],
    standalone: true,
    imports: [SharedModule],
})
export class CuestionarioSegDesgravamenComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @Output() eventcuestionario = new EventEmitter();

    public lpreguntas: any[] = [];

    public lsolicitudpersona: any[] = [];

    public lconfiguracionpantalla: any[] = [];

    public cpersonaprincipal: null;

    lopcionesrespuesta = [
        { label: 'Sí', value: true },
        { label: 'No', value: false }
    ];

    public coperacion: any = "";

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TcarOperacionSegDesgraResp', 'TCAROPERACIONSEGDESGRARESP', false, true);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        super.crearNuevo();
    }

    actualizar() {
        this.lregistros.forEach(element => {
            this.selectRegistro(element);
            this.registro.pk.coperacion = this.coperacion;
            if (!this.registro.respuesta) {
                this.registro.mdatos.fechadiagnostico = null
                this.registro.enfermedad = null;
                this.registro.medicotratante = null;
                this.registro.fechadiagnostico = null;
            } else {
                this.registro.fechadiagnostico = this.fechaToInteger(this.registro.mdatos.fechadiagnostico);
            }
            super.actualizar();
        });
        this.grabar();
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

    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.cpregunta', this.mfiltros, this.mfiltrosesp);
        this.addConsulta(consulta);
        return consulta;
    }

    public fijarFiltrosConsulta() {
        this.mfiltros.pk_coperacion = this.coperacion;
        this.mfiltrosesp.cpregunta = `in (select p.pk from TcarPreguntaSeguroDesgravamen p where p.activo = true)`
    }

    /** Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        if (resp.cod === 'OK') {
            super.postQueryEntityBean(resp);

            if (resp.TCARSOLICITUDPERSONA) {
                this.lsolicitudpersona = resp.TCARSOLICITUDPERSONA.filter(src => src.crelacion === 1);
            }

            if (resp.TCAROPERACIONSEGDESGRARESP) {
                this.lconfiguracionpantalla = [];
                this.crearCuestionarioPersona(PRINCIPAL, this.mcampos.cpersonaprincipal, this.mcampos.npersona);
                this.addConfiguracion(0, PRINCIPAL, 'TITULAR');

                if (this.lsolicitudpersona.length > 0) {
                    this.addConfiguracion(1, CODEUDOR, 'CODEUDOR/ES');
                    this.lsolicitudpersona.forEach(element => {
                        this.crearCuestionarioPersona(CODEUDOR, element.pk.cpersona, element.mdatos.npersona);
                    });
                }
            }
        }
    }

    addConfiguracion(index: number, ctipopersona: any, titulo: any) {
        this.lconfiguracionpantalla.push({ value: index, ctipopersona: ctipopersona, titulo: titulo });
    }


    crearCuestionarioPersona(ctipopersona: any, cpersona: any, npersona: any) {
        if (this.lregistros.length > 0) {
            this.lpreguntas.forEach(element => {
                let pregunta = this.lregistros.find(src => src.pk.cpregunta === element.pk && src.cpersona === cpersona && src.catalogodetalletiporelacion === ctipopersona);
                if (pregunta) {
                    this.selectRegistro(pregunta);
                    this.registro.mdatos.pregunta = element.pregunta;
                    this.registro.mdatos.respuesta = this.registro.respuesta;
                    this.registro.mdatos.fechadiagnostico = this.integerToDate(this.registro.fechadiagnostico);
                    super.actualizar();
                } else {
                    this.crearRegistros(element, ctipopersona, cpersona, npersona);
                }
            });
        } else {
            this.lpreguntas.forEach(element => {
                this.crearRegistros(element, ctipopersona, cpersona, npersona);
            });
        }
    }

    public crearRegistros(element: any, ctipopersona: any, cpersona: any, npersona: any) {
        super.crearNuevo();
        this.registro.pk.cpregunta = element.pk;
        this.registro.pk.coperacion = this.coperacion;
        this.registro.respuesta = false;
        this.registro.enfermedad = null;
        this.registro.medicotratante = null;
        this.registro.fechadiagnostico = null;

        this.registro.cpersona = cpersona;
        this.registro.catalogotiporelacion = 9440;
        this.registro.catalogodetalletiporelacion = ctipopersona;

        this.registro.mdatos.pregunta = element.pregunta;
        this.registro.mdatos.respuesta = this.registro.respuesta;
        this.registro.mdatos.fechadiagnostico = null;
        this.registro.mdatos.npersona = npersona;
        super.actualizar();
    }

    public postQueryCatalogos(resp: any) {
        if (resp.CUESTIONARIOSEGDESGRA) {
            this.lpreguntas = [];
            this.lpreguntas = resp.CUESTIONARIOSEGDESGRA;
        }
    }


    grabar(): void {
        this.rqMantenimiento.CODMODULOORIGEN = this.mod;
        this.rqMantenimiento.CODTRANSACCIONORIGEN = this.tran;
        this.rqMantenimiento.cmodulo = 7;
        this.rqMantenimiento.ctransaccion = 259;
        this.lmantenimiento = [];
        this.crearDtoMantenimiento();
        super.grabar();
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
        if (resp.cod === 'OK') {
            this.eventcuestionario.emit({ completado: true });
        } else {
            this.eventcuestionario.emit({ completado: false });
        }
    }

    public mostrarCuestionario() {
        this.mostrarDialogoGenerico = true;
    }

    public cambioEstado(event: any, reg: any) {
        if (event.value != null) {
            reg.respuesta = event.value;
        }
    }


}
