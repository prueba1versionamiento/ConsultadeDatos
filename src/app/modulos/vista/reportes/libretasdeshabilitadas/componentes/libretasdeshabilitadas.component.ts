import { AfterViewInit, Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';


@Component({
    selector: 'app-libretas-anuladas',
    templateUrl: 'libretasdeshabilitadas.html',
    standalone: true,
    imports: [SharedModule, JasperModule, LovUsuariosComponent]
})
export class LibretasDeshabilitadasComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;


    @ViewChild(LovUsuariosComponent, { static: false })
    private lovUsuarios: LovUsuariosComponent;

    @ViewChild('caja', { static: false })
    public jasper: JasperComponent;

    public lsucursales: SelectItem[] = [{ label: '...', value: null }];
    public lagenciastotal: SelectItem[] = [{ label: '...', value: null }];
    public lagencias: SelectItem[] = [{ label: '...', value: null }];

    lsucursales2: any;
    lSucursales2Original: any;
    public todasLasSucursales = true;
    public todosLosUsuarios = true;
    public permitirTodo = false;
    public permitirAgencia = false;
    public muestrausuario = false;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'Abstract', 'LIBRETASDESHABILITADAS', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultarCatalogos();

        //GENERAL
        if (this.tran === 1110) {
            this.muestrausuario = true;
            this.permitirTodo = true;
        }

        //SUCURSAL
        if (this.tran === 1111) {
            this.muestrausuario = true;
            this.permitirTodo = false;
        }
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
    }

    actualizar() {
    }

    eliminar() {
    }

    cancelar() {
    }

    // Inicia CONSULTA *********************
    consultar() {
    }

    validaFiltrosConsulta(): boolean {
        return true;
    }



    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        this.postQueryEntityBean;
    }

    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
    }

    public postCommit(resp: any) {
    }


    /**Muestra lov de usuarios */
    mostrarLovUsuarios(): void {
        if (!this.permitirTodo && this.permitirAgencia) {
            this.lovUsuarios.mostrarSucursal = false;
            this.lovUsuarios.mfiltrosigual.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
            this.lovUsuarios.consultar();
        }
        this.lovUsuarios.showDialog();

    }



    /**Retorno de lov de usuarios. */
    fijarLovUsuariosSelecionado(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.cusuario = reg.registro.mdatos.cusuario;
            this.mcampos.npersona = reg.registro.mdatos.npersona;
        }
    }


    consultarCatalogos(): void {
        this.encerarConsultaCatalogos();

        const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
        consultaSucursal.cantidad = 50;
        this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

        const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
        consultaAgencia.cantidad = 500;
        this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.lagenciastotal, this.llenarAgenciasTodas, null, this.componentehijo);

        super.ejecutarConsultaCatalogos();
    }

    public llenarAgenciasTodas(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componente = null): any {
        componente.lagenciastotal = pListaResp;
        componente.consultar();
    }

    // Actualiza sucursal de inicio y fin.
    public actualizarTodasSucursales() {
        this.mcampos.sucinicio = null;
        this.mcampos.ageinicio = null;
    }

    cambiarTodas(): void {

        this.lsucursales.forEach((a, i) => {
            if (Number(a.value) === Number(this.mcampos.sucinicio)) {
                this.lsucursales[i].label = 'TODAS';
                return;
            }
        });

        while (this.lsucursales2.length > 0) {
            this.lsucursales2.pop();
        }

        this.lSucursales2Original.forEach(a => {
            this.lsucursales2.push({ label: a.label, value: a.value });
        }
        );

        this.lsucursales2.forEach((a, j) => {
            if (Number(a.value) === Number(this.mcampos.sucfin)) {
                this.lsucursales2[j].label = 'TODAS';
                return;
            }
        });
    }

    fijarListaAgencias(csucursal: any) {
        this.lagencias = [];
        if (this.mcampos.sucinicio != undefined && this.mcampos.sucinicio != null)
            this.mcampos.ageinicio = 1;
        else
            this.mcampos.ageinicio = null;
        this.lagencias.push({ label: '...', value: null });
        for (const i in this.lagenciastotal) {
            if (this.lagenciastotal.hasOwnProperty(i)) {
                const reg: any = this.lagenciastotal[i];
                if (reg !== undefined && reg.value !== null && reg.pk.csucursal === Number(csucursal)) {
                    this.lagencias.push({ label: reg.nombre, value: reg.pk.cagencia });
                }
            }
        }
        this.consultar();
    }
    public descargarReporte(): void {
        this.jasper.encerar();
        this.jasper.nombreReporteJasper = '5/libretasdeshabilitadas.jasper';
        this.jasper.nombreArchivo = 'Libretas Deshabilitadas';

        //Agregar parametros
        this.jasper.parametros.finicio = this.fechaToInteger(this.mfiltros.finicio);
        this.jasper.parametros.ffin = this.fechaToInteger(this.mfiltros.ffin);
        this.jasper.parametros.npersonausuario = this.appService.dtoServicios.mradicacion['np'];
        //// this.jasper.parametros.cpersonausuario =  this.mcampos.cusuario;
        this.jasper.parametros.base = 0;

        if (this.permitirTodo) {

            if (!this.todasLasSucursales) {

                if (this.mcampos.sucinicio != undefined && this.mcampos.sucinicio != null) {
                    this.jasper.parametros.csucursalope = this.mcampos.sucinicio;
                    this.jasper.parametros.nsucursalope = this.obtenerNombresucursal(this.jasper.parametros.csucursalope);
                }
            } else {
                if (this.tran === 1111 && this.mod === 5) {
                    this.jasper.parametros.csucursalope = this.appService.dtoServicios.mradicacion.csucursal;
                } else {
                    this.jasper.parametros.csucursalope = null;
                }

            }
        } else {
            this.jasper.parametros.csucursalope = this.appService.dtoServicios.mradicacion.csucursal;
            this.jasper.parametros.nsucursalope = this.obtenerNombresucursal(this.appService.dtoServicios.mradicacion.csucursal);
        }

        if (this.muestrausuario) {

            if (this.mcampos.cusuario != undefined && this.mcampos.cusuario != null) {
                this.jasper.parametros.cusuarioope = this.mcampos.cusuario;
            }
            else {
                this.jasper.parametros.cusuarioope = null;
            }
        } else {
            this.jasper.parametros.cusuarioope = null;
        }

        if (this.tran === 1112) {
            this.jasper.parametros.cusuarioope = this.appService.dtoServicios.mradicacion['cu'];
        }
        this.jasper.generaReporteCore();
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

    seleccionUsuario() {
        this.mcampos.cusuario = null;
        this.mcampos.npersona = null;
    }

}
