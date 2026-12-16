import { LovPaisesComponent } from '@cima/modulos/generales/lov/paises/componentes/lov.paises.component';
import { SelectItem } from 'primeng/api';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovRemesadorasComponent } from '../../lov/remesadoras/componentes/lov.remesadoras.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
    selector: 'app-envio-giros',
    templateUrl: 'envioGiros.html',
    standalone: true,
    imports: [SharedModule, LovPersonasComponent, LovPaisesComponent, LovRemesadorasComponent],
})
export class EnvioGirosComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild("LovPersonasComponent", { static: true })
    private lovPersonas: LovPersonasComponent;

    @ViewChild(LovPaisesComponent, { static: false })
    private lovPaises: LovPaisesComponent;

    @ViewChild(LovRemesadorasComponent, { static: false })
    private lovremesadoras: LovRemesadorasComponent;

    public ldestino: SelectItem[] = [{ label: '...', value: null }];
    public lcomisiones: any = [];
    public mostrartabla = false;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TcajGiroEnvio', 'GIROENVIO', true, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init();
        this.consultarCatalogos();
    }

    ngAfterViewInit() {
    }

    actualizar() {
        super.actualizar();
    }

    // Inicia CONSULTA *********************
    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        const consulta = super.crearConsulta(this.entityBean, 'Y', '', this.mfiltros, this.mfiltrosesp);
        this.addConsulta(consulta);
        return consulta;
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        if (this.rqConsulta.CODIGOCONSULTA === 'COMISIONENVIOGIRO') {
            this.lcomisiones = [];
            this.lcomisiones.push(resp.mcomision);
            this.mostrartabla = true;
            this.sumaComiciones(this.lcomisiones);
        } else {
            super.postQueryEntityBean(resp);
        }
        // super.postQueryEntityBean(resp);
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.selectRegistro(this.registro);
        super.actualizarFormulario();

        this.rqMantenimiento.monto = this.registro.valor + (this.tran === 1036 ? 0 : this.registro.mdatos.sumacomisiones);
        this.rqMantenimiento.monto = this.rqMantenimiento.monto.toFixed(2);

        if ((isNaN(this.rqMantenimiento.monto) || this.estaVacio(this.rqMantenimiento.monto)) && this.tran !== 1036) {
            this.mostrarMensajeError('SE DEBE CALCULAR COMISIÓN');
            return;
        }
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.crearDtoMantenimiento();
        // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
        super.grabar({ multiplecommit: false });
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
    }

    validaGrabar() {
        if (this.estaVacio(this.registro.documento) || this.estaVacio(this.registro.beneficiario) || this.estaVacio(this.registro.cdestino) ||
            this.estaVacio(this.registro.valor) || this.estaVacio(this.registro.cpaisbeneficiario) || this.estaVacio(this.registro.cremesadora) || this.estaVacio(this.registro.cpersonremitente)) {
            this.mostrarMensajeError('DEBE COMPLETAR LOS CAMPOS REQUERIDOS');
            return;
        }
        return super.validaGrabar();
    }

    /**Muestra lov de personas a la vista. */
    mostrarLovPersonas(): void {
        this.lovPersonas.mfiltros.tipodepersona = 'N';
        this.lovPersonas.showDialog();
    }

    /**Retorno de lov de personas. */
    fijarLovPersonasSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.registro.cpersonremitente = reg.registro.cpersona;
            this.mcampos.npersona = reg.registro.nombre;
        }
    }

    /**Muestra lov de paises */
    mostrarLovPaises(): void {
        this.lovPaises.showDialog();
    }

    /**Retorno de lov de paises. */
    fijarLovPaisesSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.registro.cpaisbeneficiario = reg.registro.pk;
            this.registro.mdatos.npais = reg.registro.nombre;
        }
    }

    /**Muestra lov de remesadoras */
    mostrarLovRemesadoras(): void {
        if (this.tran === 1036) {
            this.lovremesadoras.mfiltros.pk = 7986336;
        } else {
            this.lovremesadoras.mfiltros.envios = true;
        }
        this.lovremesadoras.showDialog();
        this.lovremesadoras.consultar();
    }

    /**Retorno de lov de remesadoras. */
    fijarLoRemesadorasSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.registro.cremesadora = reg.registro.pk;
            this.registro.mdatos.nremesadora = reg.registro.mdatos.nremesadora
        }
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();
        const colmotivo = super.crearConsulta('TcajGiroDestino', 'Y', 't.pk', {}, {});
        colmotivo.cantidad = 100;
        this.addConsultaCatalogos('GIRODESTINO', colmotivo, this.ldestino, this.llenaListaCatalogo, 'pk');
        this.ejecutarConsultaCatalogos();
    }

    calcularComision() {
        this.rqConsulta.mdatos.cdestino = this.registro.cdestino;
        this.rqConsulta.mdatos.valor = this.registro.valor;
        this.rqConsulta.mdatos.cpersonremitente = this.registro.cpersonremitente;
        this.rqConsulta.CODIGOCONSULTA = 'COMISIONENVIOGIRO';
        this.consultar();
    }

    sumaComiciones(lcomision: any) {
        var sumacom: number = 0;
        for (const i in lcomision) {
            if (lcomision.hasOwnProperty(i)) {
                const reg: any = lcomision[i];
                sumacom = reg.comision + reg.isd + reg.iva;
            }
        }
        this.registro.mdatos.sumacomisiones = sumacom;
    }
}
