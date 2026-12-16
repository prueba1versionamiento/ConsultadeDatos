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
  selector: 'app-reimpresion-conozcaempleado',
  templateUrl: 'conozcaempleadoreimpresion.html',
  standalone: true,
  imports: [SharedModule, JasperModule, LovUsuariosComponent],
})
export class ConozcaEmpleadoReImpresionComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: false }) formFiltros: NgForm;

  @ViewChild('empleado', { static: false })
  public jasper: JasperComponent;

  public lsucursales: SelectItem[] = [{ label: '...', value: null }];
  public lestadoactualizacion: SelectItem[] = [{ label: '...', value: null }];

  @ViewChild(LovUsuariosComponent, { static: false })
  private lovUsuarios: LovUsuariosComponent;

  public permiteImpresion = false;

  cusuarioSeleccionado: string = null;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TthuNatural', 'TTHUNATURAL', false, false);
    this.componentehijo = this;
  }

  maxYear: Date = new Date(this.anioactual, 11, 31);

  ngOnInit() {
    super.init(this.formFiltros);
    if (this.tran == 132) {
      this.cusuarioSeleccionado = this.appService.dtoServicios.mradicacion.cusuario;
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

  consultar() {
    this.crearDtoConsulta();
  }

  public crearDtoConsulta() {
    //ESTADO APROBADO
    this.mfiltros.cestado = '2';

    if (this.estaVacio(this.cusuarioSeleccionado)) {
      return this.mostrarMensajeError("CAMPOS REQUERIDOS");
    } else {
      //BUSQUEDA POR CUSUARIO
      this.mfiltrosesp.cpersona = `= (select i.cpersona from TsegUsuarioDetalle i where i.pk.cusuario = '${this.cusuarioSeleccionado}')`
    }

    if (this.estaVacio(this.mcampos.anio)) {
      return this.mostrarMensajeError("CAMPOS REQUERIDOS");
    } else {
      const fecha = new Date(this.mcampos.anio);
      const anioSelect = fecha.getFullYear();
      this.mfiltros.pk_anio = anioSelect;
    }

    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.anio', this.mfiltros, this.mfiltrosesp);
    consulta.cantidad = 10;
    this.addConsulta(consulta);
    super.consultar();
  }

  validaFiltrosConsulta(): boolean {
    return true;
  }

  public postQuery(resp: any) {
    console.log('VERIFICAR', resp)
    const datos = resp['TTHUNATURAL'];

    if (datos.length == 0) {
      const fecha = new Date(this.mcampos.anio);
      const anioSelect = fecha.getFullYear();
      return this.mostrarMensajeError(`No se encontraron datos para la persona con cusuario ${this.cusuarioSeleccionado} y año ${anioSelect}`);
    } else {
      this.permiteImpresion = true;
      this.mcampos.cconpersona = datos[0].pk.cconpersona;
      this.mcampos.cpersona = datos[0].cpersona;
    }
  }

  grabar(): void {
    // No tiene grabar.
  }

  public postCommit(resp: any) {
  }


  reporteEmpleados(): void {

    if (this.estaVacio(this.mcampos.anio)) {
      this.mostrarMensajeError('SELECCIONE UNA FECHA')
      return;
    }

    if (this.estaVacio(this.mcampos.cpersona) && this.tran == 131) {
      this.mostrarMensajeError('SELECCIONE UNA PERSONA')
      return;
    }

    const fecha = new Date(this.mcampos.anio);
    const anioSelect = fecha.getFullYear();
    this.jasper.nombreReporteJasper = '14/conozcaempleado.jasper';
    this.jasper.nombreArchivo = 'CONOZCA_EMPLEADO_' + this.mcampos.cconpersona;
    this.jasper.parametros.cpersona = this.mcampos.cpersona;
    this.jasper.parametros.cconpersona = this.mcampos.cconpersona;
    this.jasper.parametros.anio = anioSelect;
    this.jasper.generaReporteCore();
  }



  mostrarLovUsuarios(): void {
    this.lovUsuarios.showDialog();
  }


  fijarLovUsuario(reg: any): void {
    this.permiteImpresion = false
    if (reg.registro !== undefined) {
      this.mcampos.cusuario = reg.registro.mdatos.cusuario;
      this.cusuarioSeleccionado = reg.registro.mdatos.cusuario;
      this.mcampos.nusuario = reg.registro.mdatos.npersona;
      this.mcampos.cpersona = reg.registro.mdatos.cpersona;
      this.mcampos.npersona = reg.registro.nombre;
      this.mcampos.cconpersona = reg.registro.cconpersona;
    }
  }

  onDateSelect(event: any) {
    this.permiteImpresion = false;
  }
}
