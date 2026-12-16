import { ProcesoAgrupado, ProcesoHijo, RegistroActividad } from "../../interfaces/seguimiento.interface";
import { AfterViewInit, Component, OnInit, ViewChild } from "@angular/core";
import { BaseComponent } from "@cima/libreria/util/componentes/base.component";
import { AppService } from "@cima/libreria/servicios/cima-lib-app.service";
import { Router } from "@angular/router";
import { LovProvinciasComponent } from "@cima/modulos/generales/lov/provincias/componentes/lov.provincias.component";
import { LovCantonesComponent } from "@cima/modulos/generales/lov/cantones/componentes/lov.cantones.component";
import { LovParroquiasComponent } from "@cima/modulos/generales/lov/parroquias/componentes/lov.parroquias.component";
import { SharedModule } from '@cima/util/shared/shared.module';
import { AccordionModule } from 'primeng/accordion';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
    selector: 'app-activacionsocios',
    templateUrl: 'activacionsocio.html',
    styleUrls: ['activacionsocio.scss'],
    standalone: true,
    imports: [SharedModule, AccordionModule, JasperModule,
        LovProvinciasComponent, LovCantonesComponent, LovParroquiasComponent],
})
export class ActivacionSocioComponent extends BaseComponent implements OnInit, AfterViewInit {

    public offset: number = 0;

    public procesosAgrupados: ProcesoAgrupado[];
    public mostrarDialogoSeguimiento: boolean = false;

    public sociosActivados: any = [];

    public tipodepersona: any;

    @ViewChild(LovProvinciasComponent, { static: false })
    private lovProvincias: LovProvinciasComponent;

    @ViewChild(LovCantonesComponent, { static: false })
    private lovCantones: LovCantonesComponent;

    @ViewChild(LovParroquiasComponent, { static: false })
    private lovParroquias: LovParroquiasComponent;

    private cpais: string = 'EC';

    public todasLasProvincias = true;

    public constructor(router: Router, appService: AppService) {
        super(router, appService, 'ABSTRACT', 'ACTSOCIOS', false);
        this.componentehijo = this;
    }

    public ngOnInit(): void {
        super.init(this.route);
    }

    public ngAfterViewInit(): void {
        this.consultar();
    }
    eliminar() {
        super.eliminar();
    }

    cancelar() {
        super.cancelar();
    }
    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public consultarAnterior() {
        if (this.offset === 0) {
            return;
        } else {
            this.offset = this.offset - 1;
            this.consultar();
        }
    }

    public consultarSiguiente() {
        this.offset = this.offset + 1;
        this.consultar();
    }


    crearDtoConsulta() {
        this.rqConsulta.CODIGOCONSULTA = 'CONSULTACUENTASINACTIVAS';
        this.rqConsulta.mdatos.offset = this.offset;
    }

    public grabar() {
        if (this.sociosActivados.length > 0) {
            this.crearDtoMantenimiento();
            super.grabar();
        } else {
            this.mostrarMensajeInfo("No se ha seleccionado algún socio para activar.")
        }
    }
    crearDtoMantenimiento() {
        this.rqMantenimiento.mdatos.sociosActivacion = this.sociosActivados;
    }

    public postCommit(resp: any): void {
        if (resp !== null && resp !== undefined) {
            this.consultar();
            this.sociosActivados = [];
            this.emitirMensajeSociosActivadosCruzados(resp);
        }
    }

    emitirMensajeSociosActivadosCruzados(resp: any) {
        if (resp.SOCIOSCRUZADOS.length > 0 || resp.SOCIOSCRUZADOS !== undefined) {
            for (let datosCruzados of resp.SOCIOSCRUZADOS) {
                let fechaIngreso = new Date(parseInt(datosCruzados.fingreso)).toLocaleDateString('en-GB');
                this.mostrarMensajeWarn("Prospección del socio con identificación " + datosCruzados.identificacion + " fue ingresada por el usuario " + datosCruzados.cusuarioasesor + " Fecha Ingreso: " + fechaIngreso);
            }
        }
    }

    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
        if (resp.TCUENTASINACTIVAS !== null && resp.TCUENTASINACTIVAS !== undefined) {
            this.lregistros = [];
            if (resp.TCUENTASINACTIVAS.length > 0) {
                this.lregistros = resp.TCUENTASINACTIVAS;
            }
            if (this.offset > 0 && resp.TCUENTASINACTIVAS.length === 0) {
                this.offset = this.offset - 1;
            }
        }

    }

    /**Muestra lov de provincias */
    mostrarLovProvincias(): void {
        this.lovProvincias.mfiltros.pk_cpais = this.cpais;
        this.lovProvincias.consultar();
        this.lovProvincias.showDialog();
    }

    /**Retorno de lov de provincias. */
    fijarLovProvinciasSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.registro.cpprovincia = reg.registro.pk.cpprovincia;
            this.mcampos.nprovincia = reg.registro.nombre;
            this.mcampos.cpprovincia = reg.registro.pk.cpprovincia;

            this.registro.ccanton = null;
            this.mcampos.ncanton = null;
            this.mcampos.ccanton = null;

            this.registro.cparroquia = null;
            this.mcampos.nparroquia = null;
            this.mcampos.cparroquia = null;

            this.registro.cciudad = null;
            this.mcampos.nciudad = null;
            this.mcampos.cciudad = null;

            this.actualizarFiltrosConsulta();
            this.mostrarLovCantones();
        }
    }

    /**Muestra lov de cantones */
    mostrarLovCantones(): void {
        if (this.estaVacio(this.cpais)) {
            this.mostrarMensajeError('PAÍS REQUERIDO');
            return;
        }
        if (this.estaVacio(this.registro.cpprovincia)) {
            this.mostrarMensajeError('PROVINCIA REQUERIDO');
            return;
        }
        this.lovCantones.mfiltros.pk_cpais = this.registro.cpais;
        this.lovCantones.mfiltros.pk_cpprovincia = this.registro.cpprovincia;
        this.lovCantones.consultar();
        this.lovCantones.showDialog();
    }

    /**Retorno de lov de cantones. */
    fijarLovCantonesSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.registro.ccanton = reg.registro.pk.ccanton;
            this.mcampos.ncanton = reg.registro.nombre;
            this.mcampos.ccanton = reg.registro.pk.ccanton;

            this.registro.cparroquia = null;
            this.mcampos.nparroquia = null;
            this.mcampos.cparroquia = null;

            this.registro.cciudad = null;
            this.mcampos.nciudad = null;
            this.mcampos.cciudad = null;

            this.actualizarFiltrosConsulta();
            this.mostrarLovParroquias();
        }
    }

    /**Muestra lov de parroquias */
    mostrarLovParroquias(): void {
        if (this.estaVacio(this.cpais)) {
            this.mostrarMensajeError('PAÍS REQUERIDO');
            return;
        }
        if (this.estaVacio(this.registro.cpprovincia)) {
            this.mostrarMensajeError('PROVINCIA REQUERIDO');
            return;
        }
        if (this.estaVacio(this.registro.ccanton)) {
            this.mostrarMensajeError('CANTÓN REQUERIDO');
            return;
        }
        this.lovParroquias.mfiltros.pk_cpais = this.registro.cpais;
        this.lovParroquias.mfiltros.pk_cpprovincia = this.registro.cpprovincia;
        this.lovParroquias.mfiltros.pk_ccanton = this.registro.ccanton;
        this.lovParroquias.consultar();
        this.lovParroquias.showDialog();
    }

    /**Retorno de lov de parroquias. */
    fijarLovParroquiasSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.registro.cparroquia = reg.registro.pk.cparroquia;
            this.mcampos.nparroquia = reg.registro.nombre;
            this.mcampos.cparroquia = reg.registro.pk.cparroquia;

            this.actualizarFiltrosConsulta();
        }
    }

    public actualizarFiltrosConsulta() {
        if (!this.todasLasProvincias) {
            this.rqConsulta.cprovincia = (this.estaVacio(this.registro.cpprovincia)) ? '' : this.registro.cpprovincia;
            this.rqConsulta.ccanton = (this.estaVacio(this.registro.ccanton)) ? '' : this.registro.ccanton;
            this.rqConsulta.cparroquia = (this.estaVacio(this.registro.cparroquia)) ? '' : this.registro.cparroquia;
        } else {
            this.rqConsulta.cprovincia = null;
            this.rqConsulta.ccanton = null;
            this.rqConsulta.cparroquia = null;
        }
    }
}