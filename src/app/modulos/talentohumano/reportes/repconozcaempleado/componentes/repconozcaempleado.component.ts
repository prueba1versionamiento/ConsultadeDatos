import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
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
  selector: 'app-rep-empleados',
  templateUrl: 'repconozcaempleado.html',
  standalone: true,
  imports: [SharedModule, JasperModule, LovUsuariosComponent],
})
export class RepConozcaEmpleadoComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: false }) formFiltros: NgForm;

  @ViewChild('empleado', { static: false })
  public jasper: JasperComponent;

  public lsucursales: SelectItem[] = [{ label: '...', value: null }];
  public lestadoactualizacion: SelectItem[] = [{ label: '...', value: null }];

  @ViewChild(LovUsuariosComponent, { static: false })
  private lovUsuarios: LovUsuariosComponent;

  public todasLasSucursales = false;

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

    const consultaCatalogo = super.crearConsulta("TgenCatalogoDetalle", "Y", "t.nombre", null, null, { pk_ccatalogo: 9424, activo: true });
    consultaCatalogo.cantidad = 20;
    this.addConsultaCatalogos('ESTADO', consultaCatalogo, this.lestadoactualizacion, super.llenaListaCatalogo, 'pk.cdetalle');

    this.ejecutarConsultaCatalogos();
  }


  public actualizarTodasSucursales(event: any) {
    if (event.checked) {
      this.mcampos.sucursal = null;
    }
  }


  reporteEmpleados(): void {

    let fcontable = this.appService.dtoServicios.mradicacion.fcontable.toString();
    let anioContableString = fcontable.substring(0, Math.min(4, fcontable.length));
    let anioContable = parseInt(anioContableString);

    this.jasper.parametros.anio = anioContable;
    this.jasper.parametros.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    this.jasper.parametros.fdesde = this.fechaToInteger(this.mcampos.fdesde);
    this.jasper.parametros.fhasta = this.fechaToInteger(this.mcampos.fhasta);

    if (!this.todasLasSucursales) {
      this.jasper.parametros.csucursalselect = this.mcampos.sucursal;
    } else {
      this.jasper.parametros.csucursalselect = null;
    }




    if (!this.estaVacio(this.mcampos.cpersona)) {
      this.jasper.parametros.cpersona = this.mcampos.cpersona;
    } else {
      this.jasper.parametros.cpersona = null;
    }

    if (!this.estaVacio(this.mcampos.estado)) {
      if (this.mcampos.estado == 'PRO') {
        this.jasper.parametros.ctramite = null;
        this.jasper.parametros.cestado = 2;
      } else {
        this.jasper.parametros.ctramite = this.mcampos.estado;
        this.jasper.parametros.cestado = 1;
      }
    } else {
      this.jasper.parametros.ctramite = null;
      this.jasper.parametros.cestado = null;
    }



    this.jasper.nombreReporteJasper = '14/actualizaciondedatos.jasper';
    this.jasper.nombreArchivo = 'SOLICITUD-ACTUALIZACION' + this.appService.dtoServicios.mradicacion.fcontable;
    this.jasper.generaReporteCore();
  }



  mostrarLovUsuarios(): void {
    this.lovUsuarios.showDialog();
  }



  fijarLovUsuario(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.cusuario = reg.registro.mdatos.cusuario;
      this.mcampos.cpersona = reg.registro.mdatos.cpersona;
      this.mcampos.nusuario = reg.registro.mdatos.npersona;
    }
  }
}
