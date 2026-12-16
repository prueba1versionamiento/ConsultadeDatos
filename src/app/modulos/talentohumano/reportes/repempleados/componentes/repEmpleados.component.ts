import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { SelectItem } from 'primeng/api';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';


@Component({
  selector: 'app-rep-empleados',
  templateUrl: 'repEmpleados.html',
  standalone: true,
  imports: [SharedModule, JasperModule, LovPersonasComponent],
})
export class RepEmpleadosComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: false }) formFiltros: NgForm;

  @ViewChild('empleado', { static: false })
  public jasper: JasperComponent;

  public lsucursales: SelectItem[] = [{ label: '...', value: null }];
  public lagenciastotal: SelectItem[] = [{ label: '...', value: null }];
  public lagencias: SelectItem[] = [{ label: '...', value: null }];


  public lcargo: SelectItem[] = [{ label: '...', value: null }];
  public lgenero: SelectItem[] = [{ label: '...', value: null }, { label: 'FEMENINO', value: "F" }, { label: 'MASCULINO', value: "M" }];


  @ViewChild(LovPersonasComponent, { static: true })
  private lovempleados: LovPersonasComponent;

  public todasLasSucursales = true;
  public contratoactivo = true;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'Abstract', 'EMPELADOS', false, false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.consultarCatalogos();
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

  consultar() {

  }

  validaFiltrosConsulta(): boolean {
    return true;
  }

  public postQuery(resp: any) {

  }

  grabar(): void {
    // No tiene grabar.
  }

  public postCommit(resp: any) {
  }


  consultarCatalogos(): void {
    this.encerarConsultaCatalogos();

    const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
    consultaSucursal.cantidad = 50;
    this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

    const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
    consultaAgencia.cantidad = 500;
    this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.lagenciastotal, this.llenarAgenciasTodas, null, this.componentehijo);

    const consultaCargo = super.crearConsulta('TgenCargo', 'Y', 't.nombre', {}, {});
    consultaCargo.cantidad = 1000;
    this.addConsultaCatalogos('CARGO', consultaCargo, this.lcargo, super.llenaListaCatalogo, 'pk');

    this.ejecutarConsultaCatalogos();
  }

  public llenarAgenciasTodas(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componente = null): any {
    componente.lagenciastotal = pListaResp;
    componente.consultar();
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

  public actualizarTodasSucursales() {
    this.mcampos.sucinicio = null;
    this.mcampos.ageinicio = null;
  }

  reporteEmpleados(): void {
    if (!this.todasLasSucursales) {
      if (this.mcampos.sucinicio != undefined && this.mcampos.sucinicio != null) {
        this.jasper.parametros.csucursalope = this.mcampos.sucinicio;
      } else {
        this.jasper.parametros.csucursalope = 0;
      }
      if (this.mcampos.ageinicio != undefined && this.mcampos.ageinicio != null) {
        this.jasper.parametros.cagenciaope = this.mcampos.ageinicio;
      } else {
        this.jasper.parametros.cagenciaope = 0;
      }
    } else {
      this.jasper.parametros.csucursalope = 0;
      this.jasper.parametros.cagenciaope = 0;
    }

    if (this.mcampos.fingreso != undefined && this.mcampos.fingreso != null && this.mcampos.fingreso != '') {
      this.jasper.parametros.fIngreso = this.fechaToInteger(this.mcampos.fingreso);
    } else {
      this.jasper.parametros.fIngreso = 0;
    }
    if (this.mcampos.identificacion != undefined && this.mcampos.identificacion != null && this.mcampos.identificacion != '') {
      this.jasper.parametros.identificacion = this.mcampos.identificacion;
    } else {
      this.jasper.parametros.identificacion = 0;
    }

    if (this.mcampos.edad != undefined && this.mcampos.edad != null && this.mcampos.edad != '') {
      this.jasper.parametros.edad = parseInt(this.mcampos.edad);
    } else {
      this.jasper.parametros.edad = 0;
    }

    if (this.mcampos.cargoactual != undefined && this.mcampos.cargoactual != null && this.mcampos.cargoactual != '') {
      this.jasper.parametros.ccargo = this.mcampos.cargoactual.ccargo;
      this.jasper.parametros.carea = this.mcampos.cargoactual.carea;
    } else {
      this.jasper.parametros.ccargo = 0;
      this.jasper.parametros.carea = 0;
    }

    if (this.mcampos.cgenero != undefined && this.mcampos.cgenero != null && this.mcampos.cgenero != '') {
      this.jasper.parametros.genero = this.mcampos.cgenero;
    } else {
      this.jasper.parametros.genero = '0';
    }

    this.jasper.parametros.contratoactivo = this.contratoactivo ? 1 : 0;
    this.jasper.nombreReporteJasper = '14/empleados.jasper';
    this.jasper.nombreArchivo = 'EMPLEADOS-' + this.appService.dtoServicios.mradicacion.fcontable;
    this.jasper.generaReporteCore();
  }

  mostrarEmpleado(): void {
    this.lovempleados.mfiltros.tipodepersona = 'N';
    this.lovempleados.showDialog();
  }

  fijarLovEmpleado(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.identificacion = reg.registro.identificacion;
      this.mcampos.npersona = reg.registro.nombre;
      this.mcampos.cpersona = reg.registro.cpersona;
    }
  }
}
